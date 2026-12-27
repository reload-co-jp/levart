// @vitest-environment node
import { describe, expect, it } from "vitest"
import { createPublicDataset } from "./data/public-dataset"
import { NOW, loadFixtures } from "./data/__tests__/helpers"
import {
  areaMetadataText,
  firstSpotImage,
  genreMetadataText,
  pageMetadata,
  spotDescription,
  spotTitle,
  withPrefecture,
} from "./metadata"

const pub = () => createPublicDataset(loadFixtures(), NOW)

describe("pageMetadata", () => {
  it("sets canonical and og:url to the page itself", () => {
    const meta = pageMetadata({
      title: "スポット",
      description: "説明",
      path: "/spots/",
    })
    expect(meta.alternates?.canonical).toBe("/spots/")
    expect(meta.openGraph).toMatchObject({
      url: "/spots/",
      siteName: "levart",
      locale: "ja_JP",
      type: "website",
    })
  })

  it("keeps empty listing pages out of the index", () => {
    const base = { title: "t", description: "d", path: "/routes/" }
    expect(pageMetadata(base)).not.toHaveProperty("robots")
    expect(pageMetadata({ ...base, index: false }).robots).toEqual({
      index: false,
      follow: true,
    })
  })

  it("marks article pages and leaves out missing dates", () => {
    const og = pageMetadata({
      title: "t",
      description: "d",
      path: "/articles/a/",
      article: { publishedTime: "2026-01-01", modifiedTime: null },
    }).openGraph as Record<string, unknown>
    expect(og.type).toBe("article")
    expect(og.publishedTime).toBe("2026-01-01")
    expect(og).not.toHaveProperty("modifiedTime")
  })
})

describe("spotTitle", () => {
  it("adds the prefecture and the practical information shown", () => {
    const p = pub()
    const spot = p.spots.find((s) => s.slug === "fx-spot-a")!
    expect(spotTitle(p, spot)).toBe(
      `${spot.name}（【架空】テスト県）の料金・営業時間`
    )
  })

  it("promises no practical information when there is none", () => {
    const p = { ...pub(), spotFacts: [] }
    const spot = p.spots.find((s) => s.slug === "fx-spot-a")!
    expect(spotTitle(p, spot)).toBe(`${spot.name}（【架空】テスト県）`)
  })

  it("leaves a prefecture's own name as it is", () => {
    expect(withPrefecture(pub(), "【架空】テスト県", "fx-area-pref")).toBe(
      "【架空】テスト県"
    )
  })
})

describe("spotDescription", () => {
  const describeWith = (overview: string | null) => {
    const p = pub()
    const spot = p.spots.find((s) => s.slug === "fx-spot-b")!
    return spotDescription(p, { ...spot, summary: "要約", overview })
  }
  const base = "要約。所在地は【架空】テスト県【架空】テスト市。"

  it("adds the place and whole overview sentences that fit", () => {
    expect(describeWith("一文目（注。）です。\n\n二文目。")).toBe(
      `${base}一文目（注。）です。二文目。`
    )
    expect(describeWith(`短い文。${"長".repeat(120)}。`)).toBe(
      `${base}短い文。`
    )
  })

  it("works without an overview", () => {
    expect(describeWith(null)).toBe(base)
  })
})

describe("areaMetadataText", () => {
  it("names the listed spots and promises none when there are none", () => {
    const p = pub()
    const area = p.areas.find((a) => a.id === "fx-area-city")!
    const spots = ["a", "b", "c", "d", "e"].map((name) => ({ name }))
    const text = areaMetadataText(p, { ...area, description: null }, spots)
    expect(text.title).toBe(
      "【架空】テスト市（【架空】テスト県）の観光スポット"
    )
    expect(text.description).toContain("5件を紹介。a、b、c、dなどの")
    expect(areaMetadataText(p, area, []).title).not.toContain("スポット")
  })
})

describe("genreMetadataText", () => {
  it("names the prefectures and spots it lists", () => {
    const p = pub()
    const text = genreMetadataText(p, p.genres[0], p.spots)
    expect(text.title).toBe(
      "【架空】自然の国内旅行スポット（【架空】テスト県）"
    )
    expect(text.description).toContain("スポット2件")
  })
})

describe("firstSpotImage", () => {
  it("returns null when no spot has a public cover image", () => {
    expect(firstSpotImage(pub(), [{ coverImageId: null }])).toBeNull()
  })
})
