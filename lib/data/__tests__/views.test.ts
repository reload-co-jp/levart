// @vitest-environment node
import { describe, expect, it } from "vitest"
import { distanceKm, findNearbySpots, mapLinks } from "../geo"
import { createPublicDataset } from "../public-dataset"
import {
  buildAreaIndex,
  buildAreaView,
  buildArticleView,
  buildHomeView,
  buildRouteView,
  buildThemeView,
  groupArticlesByPrefecture,
} from "../views"
import { emptyDataset } from "../dataset"
import { NOW, loadFixtures } from "./helpers"

const pub = () => createPublicDataset(loadFixtures(), NOW)
const ids = (items: { id: string }[]) => items.map((i) => i.id).sort()

describe("geo", () => {
  it("computes great-circle distances", () => {
    // Tokyo Station to Osaka Station is roughly 400 km.
    const d = distanceKm(
      { latitude: 35.681, longitude: 139.767 },
      { latitude: 34.702, longitude: 135.496 }
    )
    expect(d).toBeGreaterThan(395)
    expect(d).toBeLessThan(410)
  })

  it("finds nearby public spots only, nearest first", () => {
    const p = pub()
    const origin = p.spots.find((s) => s.id === "fx-spot-published")!
    const nearby = findNearbySpots(origin, p.spots)
    expect(nearby.map((n) => n.spot.id)).toEqual(["fx-spot-city"]) // draft spot excluded
    expect(nearby[0].distanceKm).toBeGreaterThan(3)
    expect(findNearbySpots(origin, p.spots, { radiusKm: 1 })).toEqual([])
  })

  it("never guesses a location", () => {
    const p = pub()
    const origin = { ...p.spots[0], location: null }
    expect(findNearbySpots(origin, p.spots)).toEqual([])
  })

  it("builds external map links", () => {
    expect(mapLinks({ latitude: 35, longitude: 135 }).openStreetMap).toContain(
      "mlat=35&mlon=135"
    )
  })
})

describe("area views", () => {
  it("returns null for areas without content", () => {
    expect(buildAreaView(pub(), "fx-empty")).toBeNull()
    expect(buildAreaView(pub(), "missing")).toBeNull()
  })

  it("aggregates descendants and links only areas with pages", () => {
    const view = buildAreaView(pub(), "fx-pref")!
    expect(ids(view.spots)).toEqual(["fx-spot-city", "fx-spot-published"])
    expect(view.childAreas.map((c) => c.area.id)).toEqual(["fx-area-city"])
    expect(view.linkedAncestors.map((a) => a.id)).toEqual(["fx-area-country"])
    // The article is tagged to the city, which is inside the prefecture.
    expect(ids(view.articles)).toEqual(["fx-article-published"])
    expect(ids(buildAreaView(pub(), "fx-town")!.articles)).toEqual([])
    expect(ids(view.routes)).toEqual(["fx-route-public"])
  })

  it("builds an index tree of areas with content", () => {
    const tree = buildAreaIndex(pub())
    expect(tree.map((n) => n.area.id)).toEqual(["fx-area-country"])
    expect(tree[0].children.map((n) => n.area.id)).toEqual(["fx-area-pref"])
  })
})

describe("theme, article and route views", () => {
  it("groups articles by prefecture and puts multi-area articles last", () => {
    const p = pub()
    const [article] = p.articles
    const groupsWith = (areaIds: string[]) =>
      groupArticlesByPrefecture({
        ...p,
        articles: [article, { ...article, id: "other", areaIds }],
      }).map((g) => [g.prefecture?.id ?? null, g.articles.map((a) => a.id)])

    expect(groupsWith(["fx-area-pref"])).toEqual([
      ["fx-area-pref", [article.id, "other"]],
    ])
    expect(groupsWith(["fx-area-pref", "fx-area-country"])).toEqual([
      ["fx-area-pref", [article.id]],
      [null, ["other"]],
    ])
  })

  it("builds a theme view only when it has content", () => {
    expect(buildThemeView(pub(), "fx-unused")).toBeNull()
    const view = buildThemeView(pub(), "fx-walk")!
    expect(ids(view.spots)).toEqual(["fx-spot-published"])
    expect(ids(view.routes)).toEqual(["fx-route-public"])
  })

  it("builds an article view with public references only", () => {
    expect(buildArticleView(pub(), "fx-article-draft")).toBeNull()
    const view = buildArticleView(pub(), "fx-article-published")!
    expect(view.spotRefs.map((r) => [r.spot.id, r.role])).toEqual([
      ["fx-spot-published", "main"],
    ])
    expect(ids(view.sources)).toEqual(["fx-src-approved"])
    expect(ids(view.areas)).toEqual(["fx-area-city"])
    expect(view.coverImage?.id).toBe("fx-img-cleared")
  })

  it("orders route stops", () => {
    const view = buildRouteView(pub(), "fx-route-a")!
    expect(view.stops.map((s) => s.spot.id)).toEqual([
      "fx-spot-published",
      "fx-spot-city",
    ])
    expect(buildRouteView(pub(), "fx-route-b")).toBeNull() // contains a draft spot
  })
})

describe("home view", () => {
  it("collects public content without ranking", () => {
    const home = buildHomeView(pub())
    expect(ids(home.articles)).toEqual(["fx-article-published"])
    expect(ids(home.spots)).toEqual(["fx-spot-city", "fx-spot-published"])
    expect(home.areas.map((a) => a.id)).toEqual(["fx-area-pref"])
  })

  it("is empty for empty data", () => {
    const home = buildHomeView(createPublicDataset(emptyDataset(), NOW))
    expect([
      home.articles,
      home.spots,
      home.themes,
      home.areas,
      home.routes,
    ]).toEqual([[], [], [], [], []])
  })
})
