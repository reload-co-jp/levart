/**
 * Checks that every internal link and image in the static export (out/)
 * points at a generated file. Run by `pnpm build` after `next build`.
 */
import fs from "node:fs"
import path from "node:path"
import { findBrokenLinks } from "../lib/link-check"

const outDir = path.join(process.cwd(), "out")
if (!fs.existsSync(outDir)) {
  console.error("out/ がありません。先に next build を実行してください。")
  process.exit(1)
}

const broken = findBrokenLinks(outDir)
for (const b of broken) console.error(`リンク切れ ${b.page} → ${b.target}`)
if (broken.length > 0) {
  console.error(`リンク切れが ${broken.length} 件あります`)
  process.exit(1)
}
console.log("内部リンク OK")
