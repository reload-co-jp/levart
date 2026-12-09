/**
 * Checks width/height in data/images.json against the files in
 * public/images/. With --write, fills in missing sizes and fixes wrong ones.
 *
 *   pnpm images:size           report only (exit 1 if anything is off)
 *   pnpm images:size --write   update data/images.json
 */
import fs from "node:fs"
import path from "node:path"
import * as prettier from "prettier"
import { checkImageSizes, needsSizeUpdate } from "../lib/data/image-size-sync"
import { readLocalImageSize } from "../lib/data/local-image"
import { PRODUCTION_LOCATION } from "../lib/data/production"
import { imageSchema } from "../lib/data/schema"

const main = async () => {
  const write = process.argv.includes("--write")
  const file = path.join(PRODUCTION_LOCATION.dataDir, "images.json")
  const raw: unknown = JSON.parse(fs.readFileSync(file, "utf8"))
  const parsed = imageSchema.array().safeParse(raw)
  if (!parsed.success) {
    console.error(
      "data/images.json の形式が正しくありません。先に pnpm validate:data で確認してください。"
    )
    process.exit(1)
  }

  const checks = checkImageSizes(parsed.data, (p) => readLocalImageSize(p))
  for (const c of checks) {
    if (c.result === "ok") {
      console.log(`OK     ${c.id}: ${c.size.width}×${c.size.height}`)
    } else if (c.result === "unset") {
      console.log(`未設定 ${c.id}: 実寸 ${c.size.width}×${c.size.height}`)
    } else if (c.result === "mismatch") {
      console.log(
        `不一致 ${c.id}: 記録 ${c.recorded.width}×${c.recorded.height} / 実寸 ${c.size.width}×${c.size.height}`
      )
    } else {
      console.log(
        `読取不可 ${c.id}: public${c.path} がないか、未対応の形式です（PNG・JPEG・GIF・WebP に対応）`
      )
    }
  }

  const updates = checks.filter(needsSizeUpdate)
  const unreadable = checks.filter((c) => c.result === "unreadable").length
  console.log(
    `画像 ${checks.length} 件 — 更新対象 ${updates.length} 件、読取不可 ${unreadable} 件`
  )

  if (!write) {
    if (updates.length > 0) {
      console.log("pnpm images:size --write で width・height を更新できます。")
    }
    process.exit(updates.length + unreadable > 0 ? 1 : 0)
  }
  if (updates.length === 0) return

  // Edit the raw records so that every other field stays exactly as written.
  const records = raw as { id: string; width: unknown; height: unknown }[]
  for (const u of updates) {
    const record = records.find((r) => r.id === u.id)!
    record.width = u.size.width
    record.height = u.size.height
  }
  const options = await prettier.resolveConfig(file)
  const output = await prettier.format(JSON.stringify(records), {
    ...options,
    filepath: file,
  })
  fs.writeFileSync(file, output)
  console.log(`data/images.json を更新しました（${updates.length} 件）`)
  if (unreadable > 0) process.exit(1)
}

main()
