// @vitest-environment node
import { describe, expect, it } from "vitest"
import {
  areasWithContent,
  createPublicDataset,
  evidenceForSpot,
  factsForSpot,
  genresWithContent,
  spotsInArea,
  themesWithContent,
} from "../public-dataset"
import { emptyDataset } from "../dataset"
import { NOW, loadFixtures } from "./helpers"

const ids = (items: { id: string }[]) => items.map((i) => i.id).sort()

describe("createPublicDataset", () => {
  const pub = createPublicDataset(loadFixtures(), NOW)

  it("publishes only published spots", () => {
    expect(ids(pub.spots)).toEqual(["fx-spot-city", "fx-spot-published"])
  })

  it("uses only approved sources", () => {
    expect(ids(pub.sources)).toEqual(["fx-src-approved", "fx-src-official"])
  })

  it("publishes only approved evidence with a usable source and public spot", () => {
    expect(ids(pub.reviewEvidence)).toEqual(["fx-ev-public"])
    expect(evidenceForSpot(pub, "fx-spot-published")).toHaveLength(1)
  })

  it("publishes only rights-cleared, approved images and drops other references", () => {
    expect(ids(pub.images)).toEqual(["fx-img-cleared"])
    expect(
      pub.spots.find((s) => s.id === "fx-spot-city")!.coverImageId
    ).toBeNull()
    expect(
      pub.spots.find((s) => s.id === "fx-spot-published")!.coverImageId
    ).toBe("fx-img-cleared")
  })

  it("hides routes containing non-public spots", () => {
    expect(ids(pub.routes)).toEqual(["fx-route-public"])
  })

  it("publishes only published articles and strips non-public references", () => {
    expect(ids(pub.articles)).toEqual(["fx-article-published"])
    const article = pub.articles[0]
    expect(article.spotRefs.map((r) => r.spotId)).toEqual(["fx-spot-published"])
    expect(article.sourceIds).toEqual(["fx-src-approved"])
  })

  it("never publishes unreviewed facts and attaches a status to the rest", () => {
    expect(
      factsForSpot(pub, "fx-spot-published").map((f) => [f.id, f.status])
    ).toEqual([
      ["fx-fact-current", "current"],
      ["fx-fact-stale", "needsRecheck"],
    ])
  })

  it("keeps only usable sources behind the background text", () => {
    const ds = loadFixtures()
    ds.spots[0].background!.sourceIds.push("fx-src-unreviewed")
    const spot = createPublicDataset(ds, NOW).spots.find(
      (s) => s.id === "fx-spot-published"
    )!
    expect(spot.background?.sourceIds).toEqual(["fx-src-official"])
  })

  it("drops inactive masters", () => {
    expect(ids(pub.genres)).toEqual(["fx-genre-nature"])
  })

  it("does not publish anything that is not published, whatever else is set", () => {
    const ds = loadFixtures()
    ds.articles.forEach((a) => (a.publicationStatus = "inReview"))
    ds.spots.forEach((s) => (s.publicationStatus = "archived"))
    const p = createPublicDataset(ds, NOW)
    expect([
      p.spots,
      p.articles,
      p.routes,
      p.reviewEvidence,
      p.spotFacts,
    ]).toEqual([[], [], [], [], []])
  })
})

describe("content-based page generation", () => {
  const pub = createPublicDataset(loadFixtures(), NOW)

  it("counts spots in descendant areas", () => {
    expect(ids(spotsInArea(pub, "fx-area-pref"))).toEqual([
      "fx-spot-city",
      "fx-spot-published",
    ])
    expect(ids(spotsInArea(pub, "fx-area-town"))).toEqual(["fx-spot-published"])
  })

  it("lists only areas, themes and genres with public content", () => {
    expect(ids(areasWithContent(pub))).toEqual([
      "fx-area-city",
      "fx-area-country",
      "fx-area-pref",
      "fx-area-town",
    ])
    expect(ids(themesWithContent(pub))).toEqual(["fx-theme-walk"])
    expect(ids(genresWithContent(pub))).toEqual(["fx-genre-nature"])
  })

  it("handles an empty dataset", () => {
    const empty = createPublicDataset(emptyDataset(), NOW)
    expect(areasWithContent(empty)).toEqual([])
    expect(themesWithContent(empty)).toEqual([])
  })
})
