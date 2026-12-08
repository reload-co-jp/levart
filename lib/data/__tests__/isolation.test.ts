// @vitest-environment node
import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { checkArticleBodies } from "../mdx"
import { loadFixtures } from "./helpers"

const SOURCE_DIRS = ["app", "components", "lib", "scripts", "styles"]

const listSourceFiles = (dir: string): string[] => {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory())
      return entry.name === "__tests__" ? [] : listSourceFiles(full)
    return /\.(ts|tsx|js|mjs)$/.test(entry.name) && !/\.test\./.test(entry.name)
      ? [full]
      : []
  })
}

describe("fixture isolation", () => {
  it("application code never references fixtures/", () => {
    const offenders = SOURCE_DIRS.flatMap((d) =>
      listSourceFiles(path.join(process.cwd(), d))
    )
      .filter((file) =>
        /["'`][^"'`\n]*fixtures[^"'`\n]*["'`]/.test(
          fs.readFileSync(file, "utf8")
        )
      )
      .map((file) => path.relative(process.cwd(), file))
    expect(offenders).toEqual([])
  })

  it("every fixture entity is marked as fictional", () => {
    const ds = loadFixtures()
    const { aspectTags, ...rest } = ds
    for (const items of Object.values(rest)) {
      for (const item of items) expect(item.id.startsWith("fx-")).toBe(true)
    }
    for (const tag of aspectTags) expect(tag.name).toContain("【架空】")
    for (const spot of ds.spots) expect(spot.name).toContain("【架空】")
  })
})

describe("MDX bodies", () => {
  it("compiles fixture articles", async () => {
    expect(await checkArticleBodies(loadFixtures().articles)).toEqual([])
  })

  it("reports invalid MDX", async () => {
    const [article] = loadFixtures().articles
    expect(
      await checkArticleBodies([{ ...article, body: "<Broken" }])
    ).toHaveLength(1)
  })
})
