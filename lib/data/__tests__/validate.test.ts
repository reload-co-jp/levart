// @vitest-environment node
import { describe, expect, it } from "vitest"
import { validateDataset } from "../validate"
import { loadDataset } from "../load"
import { PRODUCTION_LOCATION } from "../production"
import { loadFixtures } from "./helpers"

const errorsOf = (ds: ReturnType<typeof loadFixtures>, production = false) =>
  validateDataset(ds, { production }).errors.map((e) => `${e.id}: ${e.message}`)

describe("validateDataset", () => {
  it("fixtures have no errors and the expected warnings", () => {
    const { errors, warnings } = validateDataset(loadFixtures(), {
      production: false,
    })
    expect(errors).toEqual([])
    expect(warnings.map((w) => w.id).sort()).toEqual([
      "fx-article-published", // draft spot reference
      "fx-article-published", // unreviewed source reference
      "fx-ev-unusable-source",
      "fx-route-with-draft",
    ])
  })

  it("production data passes (and may be empty)", () => {
    const ds = loadDataset(PRODUCTION_LOCATION)
    expect(validateDataset(ds, { production: true }).errors).toEqual([])
  })

  it("rejects fixture IDs in production data", () => {
    expect(
      errorsOf(loadFixtures(), true).some((e) => e.includes("テスト用 ID"))
    ).toBe(true)
  })

  it("detects duplicate IDs across entities and duplicate slugs", () => {
    const ds = loadFixtures()
    ds.themes[1].id = "fx-spot-draft"
    ds.spots[1].slug = ds.spots[0].slug
    const errors = errorsOf(ds)
    expect(errors.some((e) => e.includes("ID が重複"))).toBe(true)
    expect(errors.some((e) => e.includes('slug "fx-spot-a" が重複'))).toBe(true)
  })

  it("detects broken references", () => {
    const ds = loadFixtures()
    ds.spots[0].areaId = "missing-area"
    ds.reviewEvidence[0].sourceId = "missing-source"
    ds.articles[1].spotRefs[0].spotId = "missing-spot"
    const errors = errorsOf(ds)
    expect(errors).toContain(
      'fx-spot-published: areaId が存在しない ID "missing-area" を参照しています'
    )
    expect(errors).toContain(
      'fx-ev-public: sourceId が存在しない ID "missing-source" を参照しています'
    )
    expect(errors).toContain(
      'fx-article-published: spotRefs.spotId が存在しない ID "missing-spot" を参照しています'
    )
  })

  it("detects area cycles", () => {
    const ds = loadFixtures()
    ds.areas[0].parentId = "fx-area-town"
    const errors = errorsOf(ds)
    expect(errors.filter((e) => e.includes("循環"))).toHaveLength(4)
  })

  it("rejects inactive masters on public spots only", () => {
    const ds = loadFixtures()
    ds.spots[0].genreIds.push("fx-genre-retired")
    ds.spots[2].genreIds.push("fx-genre-retired") // draft: allowed
    const errors = errorsOf(ds).filter((e) => e.includes("無効化"))
    expect(errors).toEqual([
      'fx-spot-published: genreIds が無効化された "fx-genre-retired" を参照しています',
    ])
  })

  it("requires checkedAt / sourceUrl for approved records", () => {
    const ds = loadFixtures()
    ds.reviewEvidence[0].checkedAt = null
    ds.sources[0].checkedAt = null
    ds.spotFacts[0].sourceUrl = null
    ds.images[0].checkedAt = null
    const errors = errorsOf(ds)
    expect(errors).toEqual(
      expect.arrayContaining([
        "fx-ev-public: approved には checkedAt が必要です",
        "fx-src-approved: approved には checkedAt が必要です",
        "fx-fact-current: approved には sourceUrl が必要です",
        "fx-img-cleared: approved には checkedAt が必要です",
      ])
    )
  })

  it("requires license and credit for cleared images", () => {
    const ds = loadFixtures()
    ds.images[0].license = null
    ds.images[0].creditText = null
    expect(errorsOf(ds)).toEqual(
      expect.arrayContaining([
        "fx-img-cleared: cleared には license が必要です",
        "fx-img-cleared: cleared には creditText が必要です",
      ])
    )
  })

  it("checks local image files when asked", () => {
    const { errors } = validateDataset(loadFixtures(), {
      production: false,
      localImageExists: (p) => p === "/images/fx-img-cleared.jpg",
    })
    expect(errors.map((e) => e.id)).toEqual(["fx-img-unconfirmed"])
  })

  it("checks recorded image sizes against the files when asked", () => {
    const sizeOf = (width: number, height: number) => () => ({ width, height })
    const check = (size: () => { width: number; height: number } | null) =>
      validateDataset(loadFixtures(), {
        production: false,
        localImageSize: size,
      }).errors.map((e) => e.message)

    expect(check(sizeOf(1200, 800))).toEqual([])
    expect(check(() => null)).toEqual([])
    expect(check(sizeOf(800, 1200))).toEqual([
      expect.stringContaining("（1200×800）が画像ファイルの実寸（800×1200）"),
    ])
  })

  it("keeps one fact per spot and type, except other", () => {
    const ds = loadFixtures()
    ds.spotFacts[1].factType = "openingHours"
    expect(errorsOf(ds).some((e) => e.includes("openingHours が複数"))).toBe(
      true
    )
    ds.spotFacts[0].factType = "other"
    ds.spotFacts[1].factType = "other"
    expect(errorsOf(ds).some((e) => e.includes("が複数"))).toBe(false)
  })

  it("requires commercialDisclosure and publishedAt on published articles", () => {
    const ds = loadFixtures()
    const article = ds.articles.find((a) => a.id === "fx-article-published")!
    article.commercialDisclosure = null
    article.publishedAt = null
    const errors = errorsOf(ds)
    expect(errors.some((e) => e.includes("commercialDisclosure"))).toBe(true)
    expect(errors.some((e) => e.includes("publishedAt"))).toBe(true)
  })

  it("requires slug to match the file name", () => {
    const ds = loadFixtures()
    ds.articles[0].slug = "renamed"
    expect(errorsOf(ds).some((e) => e.includes("ファイル名"))).toBe(true)
  })

  it("rejects duplicate stop order in routes", () => {
    const ds = loadFixtures()
    ds.routes[0].stops[1].order = 1
    expect(errorsOf(ds).some((e) => e.includes("order 1 が重複"))).toBe(true)
  })
})

describe("article body", () => {
  it("rejects h1 headings in MDX bodies", () => {
    const ds = loadFixtures()
    ds.articles[0].body = "# 見出し\n本文"
    expect(errorsOf(ds).some((e) => e.includes("h1"))).toBe(true)
  })
})

describe("image size", () => {
  it("requires width and height together and warns when missing on cleared images", () => {
    const ds = loadFixtures()
    ds.images[0].height = null
    expect(errorsOf(ds).some((e) => e.includes("width と height"))).toBe(true)
    ds.images[0].width = null
    const { warnings } = validateDataset(ds, { production: false })
    expect(
      warnings.some(
        (w) => w.id === "fx-img-cleared" && w.message.includes("width")
      )
    ).toBe(true)
  })
})

describe("spot editorial text", () => {
  it("requires an overview to publish", () => {
    const ds = loadFixtures()
    ds.spots[0].overview = null
    ds.spots[2].overview = null // draft: allowed
    const errors = errorsOf(ds).filter((e) => e.includes("overview"))
    expect(errors).toEqual([
      "fx-spot-published: 公開する Spot には overview（概要）が必要です",
    ])
  })

  it("checks background source references", () => {
    const ds = loadFixtures()
    ds.spots[0].background!.sourceIds = ["missing-src", "fx-src-unreviewed"]
    const { errors, warnings } = validateDataset(ds, { production: false })
    expect(errors.map((e) => e.message)).toContain(
      'background.sourceIds が存在しない ID "missing-src" を参照しています'
    )
    expect(warnings.some((w) => w.message.includes("背景の出典"))).toBe(true)
  })

  it("requires alt text on approved images", () => {
    const ds = loadFixtures()
    ds.images[0].alt = " "
    expect(errorsOf(ds).some((e) => e.includes("alt"))).toBe(true)
  })
})
