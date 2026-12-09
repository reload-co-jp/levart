/**
 * Preview mode only (`pnpm dev`): publishes a spot or marks a source as
 * checked by editing the JSON in data/. The `.dev.ts` extension is only
 * routed by the dev server (see next.config.js), so the static export never
 * contains it.
 */
import fs from "node:fs"
import path from "node:path"
import { format, resolveConfig } from "prettier"
import { DataLoadError, loadDataset } from "@/lib/data/load"
import { PRODUCTION_LOCATION } from "@/lib/data/production"
import { formatIssue, validateDataset } from "@/lib/data/validate"

const today = () =>
  new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)

const actions = {
  publishSpot: {
    file: "spots.json",
    patch: () => ({ publicationStatus: "published" }),
  },
  approveSource: {
    file: "sources.json",
    patch: () => ({ reviewStatus: "approved", checkedAt: today() }),
  },
}

export type PreviewAction = keyof typeof actions

export const POST = async (req: Request) => {
  const { action, id } = (await req.json()) as {
    action: PreviewAction
    id: string
  }
  const def = actions[action]
  if (!def) return new Response("unknown action", { status: 400 })

  const file = path.join(PRODUCTION_LOCATION.dataDir, def.file)
  const original = fs.readFileSync(file, "utf8")
  const records = JSON.parse(original) as { id: string }[]
  const record = records.find((r) => r.id === id)
  if (!record) return new Response("not found", { status: 404 })
  Object.assign(record, def.patch())

  const text = await format(JSON.stringify(records), {
    ...(await resolveConfig(file)),
    filepath: file,
  })
  fs.writeFileSync(file, text)

  // Keep the data valid: undo the edit if the result breaks a rule.
  try {
    const { errors } = validateDataset(loadDataset(PRODUCTION_LOCATION), {
      production: true,
    })
    if (errors.length > 0) throw new DataLoadError(errors.map(formatIssue))
  } catch (e) {
    fs.writeFileSync(file, original)
    return new Response(e instanceof Error ? e.message : String(e), {
      status: 422,
    })
  }
  return new Response(null, { status: 204 })
}
