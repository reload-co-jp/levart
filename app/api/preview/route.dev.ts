/**
 * Preview mode only (`pnpm dev`): publishes content or marks records as
 * checked by editing the files in data/ and content/. The `.dev.ts`
 * extension is only routed by the dev server (see next.config.js), so the
 * static export never contains it.
 */
import fs from "node:fs"
import path from "node:path"
import { format, resolveConfig } from "prettier"
import { DataLoadError, loadDataset } from "@/lib/data/load"
import { PRODUCTION_LOCATION } from "@/lib/data/production"
import { formatIssue, validateDataset } from "@/lib/data/validate"

const today = () =>
  new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)

/** Returns the edited file text, or null when the record is not found. */
type Edit = (original: string, id: string) => Promise<string | null>

const editJson =
  (patch: () => object): Edit =>
  async (original, id) => {
    const records = JSON.parse(original) as { id: string }[]
    const record = records.find((r) => r.id === id)
    if (!record) return null
    Object.assign(record, patch())
    return format(JSON.stringify(records), {
      ...(await resolveConfig(PRODUCTION_LOCATION.dataDir)),
      parser: "json",
    })
  }

const publish = editJson(() => ({ publicationStatus: "published" }))
const approve = editJson(() => ({
  reviewStatus: "approved",
  checkedAt: today(),
}))

/** Edits the frontmatter lines only, so the rest of the MDX is untouched. */
const publishArticle: Edit = async (original) =>
  original
    .replace(/^publicationStatus:.*$/m, "publicationStatus: published")
    .replace(/^publishedAt:[ \t]*(null|~)?[ \t]*$/m, `publishedAt: ${today()}`)

const dataFile = (file: string) => () =>
  path.join(PRODUCTION_LOCATION.dataDir, file)

const actions = {
  publishSpot: { file: dataFile("spots.json"), edit: publish },
  publishRoute: { file: dataFile("routes.json"), edit: publish },
  publishArticle: {
    file: (id: string) => {
      const article = loadDataset(PRODUCTION_LOCATION).articles.find(
        (a) => a.id === id
      )
      return article
        ? path.join(PRODUCTION_LOCATION.articlesDir, article.filePath)
        : null
    },
    edit: publishArticle,
  },
  approveSource: { file: dataFile("sources.json"), edit: approve },
  approveEvidence: { file: dataFile("review-evidence.json"), edit: approve },
  approveFact: { file: dataFile("spot-facts.json"), edit: approve },
}

export type PreviewAction = keyof typeof actions

export const POST = async (req: Request) => {
  // Only the preview pages themselves may call this (blocks CSRF from other
  // sites open in the same browser).
  if (req.headers.get("sec-fetch-site") !== "same-origin")
    return new Response("forbidden", { status: 403 })
  const { action, id } = (await req.json()) as {
    action: PreviewAction
    id: string
  }
  if (!Object.hasOwn(actions, action) || typeof id !== "string")
    return new Response("bad request", { status: 400 })
  const def = actions[action]

  const file = def.file(id)
  if (!file) return new Response("not found", { status: 404 })
  const original = fs.readFileSync(file, "utf8")
  const text = await def.edit(original, id)
  if (text === null) return new Response("not found", { status: 404 })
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
