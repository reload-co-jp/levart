import fs from "node:fs"
import path from "node:path"

const listHtml = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) return listHtml(full)
    return e.name.endsWith(".html") ? [full] : []
  })

/** Internal (root-relative) href/src/srcset values in an HTML string. */
export const extractInternalTargets = (html: string): string[] => {
  const targets = new Set<string>()
  for (const m of html.matchAll(/\s(?:href|src)="(\/[^"#?]*)/g)) {
    if (!m[1].startsWith("//")) targets.add(decodeURI(m[1]))
  }
  for (const m of html.matchAll(/\ssrcset="([^"]*)"/gi)) {
    for (const candidate of m[1].split(",")) {
      const url = candidate.trim().split(/\s+/)[0]
      if (/^\/(?!\/)/.test(url)) targets.add(decodeURI(url))
    }
  }
  return [...targets]
}

const exists = (outDir: string, target: string) => {
  const file = path.join(outDir, target)
  if (!file.startsWith(outDir)) return false
  if (target.endsWith("/")) return fs.existsSync(path.join(file, "index.html"))
  return (
    fs.existsSync(file) ||
    fs.existsSync(`${file}.html`) ||
    fs.existsSync(path.join(file, "index.html"))
  )
}

export const findBrokenLinks = (outDir: string) =>
  listHtml(outDir).flatMap((page) =>
    extractInternalTargets(fs.readFileSync(page, "utf8"))
      .filter((target) => !exists(outDir, target))
      .map((target) => ({ page: path.relative(outDir, page), target }))
  )
