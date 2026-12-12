// @vitest-environment node
import { describe, expect, it } from "vitest"
import { createPublicDataset } from "./data/public-dataset"
import { NOW, loadFixtures } from "./data/__tests__/helpers"
import {
  firstSpotImage,
  pageMetadata,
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
  it("adds the prefecture the spot lies in", () => {
    const p = pub()
    const spot = p.spots.find((s) => s.slug === "fx-spot-a")!
    expect(spotTitle(p, spot)).toBe(`${spot.name}（【架空】テスト県）`)
  })

  it("leaves a prefecture's own name as it is", () => {
    expect(withPrefecture(pub(), "【架空】テスト県", "fx-area-pref")).toBe(
      "【架空】テスト県"
    )
  })
})

describe("firstSpotImage", () => {
  it("returns null when no spot has a public cover image", () => {
    expect(firstSpotImage(pub(), [{ coverImageId: null }])).toBeNull()
  })
})
