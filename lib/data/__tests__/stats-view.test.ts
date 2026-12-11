// @vitest-environment node
import { describe, expect, it } from "vitest"
import { createPublicDataset } from "../public-dataset"
import { buildSiteStats } from "../stats-view"
import { NOW, loadFixtures } from "./helpers"

const stats = () => buildSiteStats(createPublicDataset(loadFixtures(), NOW))

describe("buildSiteStats", () => {
  it("counts public records only", () => {
    expect(stats().overview).toEqual({
      spots: 2,
      articles: 1,
      spotsWithEvidence: 1,
      reviewSources: 1,
      evidence: 1,
    })
  })

  it("breaks down review sources, not background-only sources", () => {
    const { sources } = stats()
    expect(sources.byType).toEqual([
      { key: "forumPost", label: "掲示板への投稿", count: 1 },
    ])
    expect(sources.byLanguage.map((r) => [r.key, r.count])).toEqual([["en", 1]])
    expect(sources.byYear).toEqual([
      { key: "unknown", label: "公開日不明", count: 1 },
    ])
  })

  it("counts evidence and spots per experience value", () => {
    expect(stats().aspectTags).toEqual([
      {
        key: "quietness",
        label: "【架空】静けさ",
        evidenceCount: 1,
        spotCount: 1,
      },
    ])
    expect(stats().evidence.bySentiment.map((r) => r.key)).toEqual(["mixed"])
  })

  it("groups spots by the prefecture they lie in", () => {
    expect(stats().spots.byPrefecture).toEqual([
      {
        key: "fx-area-pref",
        label: "【架空】テスト県",
        count: 2,
        areaSlug: "fx-pref",
      },
    ])
    expect(stats().spots.byGenre.map((r) => [r.key, r.count])).toEqual([
      ["fx-genre-nature", 2],
    ])
  })
})
