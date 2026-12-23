// @vitest-environment node
import { describe, expect, it } from "vitest"
import { createPublicDataset } from "../public-dataset"
import {
  buildSpotView,
  findSameAreaSpots,
  listSpotSummaries,
} from "../spot-view"
import { NOW, loadFixtures } from "./helpers"

const pub = () => createPublicDataset(loadFixtures(), NOW)

describe("buildSpotView", () => {
  it("returns null for unknown or unpublished spots", () => {
    expect(buildSpotView(pub(), "no-such-spot")).toBeNull()
    expect(buildSpotView(pub(), "fx-spot-c")).toBeNull() // draft
  })

  it("collects only public evidence, with source and tags", () => {
    const view = buildSpotView(pub(), "fx-spot-a")!
    expect(view.evidence.map((e) => e.id)).toEqual(["fx-ev-public"])
    expect(view.evidence[0].source.id).toBe("fx-src-approved")
    expect(view.mentionedAspectTags.map((t) => t.id)).toEqual(["quietness"])
    expect(view.sources.map((s) => s.id)).toEqual([
      "fx-src-approved",
      "fx-src-official",
    ])
    expect(view.backgroundSources.map((s) => s.id)).toEqual(["fx-src-official"])
  })

  it("builds the area path from the root", () => {
    const view = buildSpotView(pub(), "fx-spot-a")!
    expect(view.areaPath.map((a) => a.id)).toEqual([
      "fx-area-country",
      "fx-area-pref",
      "fx-area-city",
      "fx-area-town",
    ])
  })

  it("keeps only facts that may be shown, with their status", () => {
    const view = buildSpotView(pub(), "fx-spot-a")!
    expect(view.facts.map((f) => [f.id, f.status])).toEqual([
      ["fx-fact-current", "current"],
      ["fx-fact-stale", "needsRecheck"],
    ])
  })

  it("hides expired facts", () => {
    const ds = loadFixtures()
    ds.spotFacts[0].validUntil = "2026-11-01"
    const view = buildSpotView(createPublicDataset(ds, NOW), "fx-spot-a")!
    expect(view.facts.map((f) => f.id)).toEqual(["fx-fact-stale"])
  })

  it("links public articles and routes and takes the latest check date", () => {
    const view = buildSpotView(pub(), "fx-spot-a")!
    expect(view.articles.map((a) => a.id)).toEqual(["fx-article-published"])
    expect(view.routes.map((r) => r.id)).toEqual(["fx-route-public"])
    expect(view.lastCheckedAt).toBe("2026-11-01")
    expect(view.coverImage?.id).toBe("fx-img-cleared")
  })

  it("has no evidence for a spot without public evidence", () => {
    const view = buildSpotView(pub(), "fx-spot-b")!
    expect(view.evidence).toEqual([])
    expect(view.coverImage).toBeNull() // rights not cleared
  })
})

describe("findSameAreaSpots", () => {
  it("widens to parent areas and leaves out the spot and excluded ones", () => {
    const p = pub()
    const spot = p.spots.find((s) => s.slug === "fx-spot-a")!
    expect(findSameAreaSpots(p, spot).map((s) => s.slug)).toEqual(["fx-spot-b"])
    expect(findSameAreaSpots(p, spot, new Set(["fx-spot-city"]))).toEqual([])
  })

  it("starts after the spot itself and wraps around", () => {
    const p = pub()
    const [base] = p.spots
    const spots = ["1", "2", "3"].map((id) => ({ ...base, id }))
    expect(
      findSameAreaSpots({ ...p, spots }, spots[1]).map((s) => s.id)
    ).toEqual(["3", "1"])
  })
})

describe("listSpotSummaries", () => {
  it("lists public spots only", () => {
    expect(
      listSpotSummaries(pub())
        .map((i) => i.spot.id)
        .sort()
    ).toEqual(["fx-spot-city", "fx-spot-published"])
  })
})
