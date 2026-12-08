// @vitest-environment node
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import { DATA_FILES, DataLoadError, loadDataset } from "../load"
import { FIXTURE_LOCATION, loadFixtures } from "./helpers"

const tmpDirs: string[] = []
const makeDataDir = (overrides: Record<string, string> = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "levart-data-"))
  tmpDirs.push(dir)
  for (const { file } of Object.values(DATA_FILES)) {
    fs.writeFileSync(path.join(dir, file), overrides[file] ?? "[]")
  }
  return dir
}
afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true })
})

describe("loadDataset", () => {
  it("loads the fixtures", () => {
    const ds = loadFixtures()
    expect(ds.spots).toHaveLength(3)
    expect(ds.articles.map((a) => a.slug)).toEqual([
      "fx-article-draft",
      "fx-article-published",
    ])
  })

  it("keeps YAML dates as ISO strings and applies frontmatter defaults", () => {
    const ds = loadFixtures()
    const draft = ds.articles.find((a) => a.id === "fx-article-draft")!
    const published = ds.articles.find((a) => a.id === "fx-article-published")!
    expect(published.publishedAt).toBe("2026-03-01")
    expect(draft.spotRefs).toEqual([])
    expect(draft.commercialDisclosure).toBeNull()
    expect(published.body).toContain("## 【架空】見出し")
  })

  it("accepts an empty dataset with no articles directory", () => {
    const ds = loadDataset({
      dataDir: makeDataDir(),
      articlesDir: "/nonexistent",
    })
    expect(Object.values(ds).every((items) => items.length === 0)).toBe(true)
  })

  it("reports a missing file", () => {
    const dir = makeDataDir()
    fs.rmSync(path.join(dir, "spots.json"))
    expect(() =>
      loadDataset({ dataDir: dir, articlesDir: "/nonexistent" })
    ).toThrow(/spots\.json: ファイルがありません/)
  })

  it("reports schema errors with file and field path", () => {
    const fixtureSpots = JSON.parse(
      fs.readFileSync(path.join(FIXTURE_LOCATION.dataDir, "spots.json"), "utf8")
    )
    fixtureSpots[0].publicationStatus = "public"
    fixtureSpots[1].extraField = true
    const dir = makeDataDir({ "spots.json": JSON.stringify(fixtureSpots) })
    try {
      loadDataset({ dataDir: dir, articlesDir: "/nonexistent" })
      expect.unreachable()
    } catch (e) {
      expect(e).toBeInstanceOf(DataLoadError)
      const issues = (e as DataLoadError).issues.join("\n")
      expect(issues).toContain("spots.json > 0.publicationStatus")
      expect(issues).toContain("extraField")
    }
  })

  it("rejects snake_case keys", () => {
    const dir = makeDataDir({
      "themes.json": JSON.stringify([
        {
          id: "t-1",
          slug: "t",
          name: "x",
          description: null,
          sort_order: 1,
          isActive: true,
        },
      ]),
    })
    expect(() =>
      loadDataset({ dataDir: dir, articlesDir: "/nonexistent" })
    ).toThrow(/sort_order|sortOrder/)
  })

  it("rejects external image URLs", () => {
    const dir = makeDataDir({
      "images.json": JSON.stringify([
        {
          id: "img-1",
          file: { storage: "local", path: "https://example.com/a.jpg" },
          alt: "",
          spotIds: [],
          articleIds: [],
          sourceUrl: null,
          creator: null,
          creditText: null,
          license: null,
          licenseUrl: null,
          usageTerms: null,
          rightsStatus: "unconfirmed",
          reviewStatus: "unreviewed",
          checkedAt: null,
        },
      ]),
    })
    expect(() =>
      loadDataset({ dataDir: dir, articlesDir: "/nonexistent" })
    ).toThrow(/\/images\/ 配下のみ/)
  })

  it("requires commercialDisclosure to be written explicitly in frontmatter", () => {
    const articlesDir = fs.mkdtempSync(
      path.join(os.tmpdir(), "levart-articles-")
    )
    tmpDirs.push(articlesDir)
    fs.writeFileSync(
      path.join(articlesDir, "a.mdx"),
      "---\nid: art-a\nslug: a\ntitle: t\ndescription: d\npublicationStatus: draft\npublishedAt: null\nupdatedAt: null\n---\nbody\n"
    )
    expect(() => loadDataset({ dataDir: makeDataDir(), articlesDir })).toThrow(
      /a\.mdx > commercialDisclosure/
    )
  })
})
