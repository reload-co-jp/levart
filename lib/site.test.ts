import { describe, expect, it } from "vitest"
import { PRODUCTION_SITE_URL, absoluteUrl, getSiteUrl } from "./site"

describe("getSiteUrl", () => {
  it("uses the production domain for production builds", () => {
    expect(getSiteUrl({ NODE_ENV: "production" })).toBe(PRODUCTION_SITE_URL)
    expect(PRODUCTION_SITE_URL).toBe("https://levart.reload.co.jp")
  })

  it("uses localhost in development", () => {
    expect(getSiteUrl({ NODE_ENV: "development" })).toBe(
      "http://localhost:3000"
    )
  })

  it("can be overridden and strips trailing slashes", () => {
    expect(
      getSiteUrl({
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://preview.example.com/",
      })
    ).toBe("https://preview.example.com")
  })
})

describe("absoluteUrl", () => {
  it("joins paths at the site root (no basePath)", () => {
    expect(absoluteUrl("/spots/a/", "https://levart.reload.co.jp")).toBe(
      "https://levart.reload.co.jp/spots/a/"
    )
  })
})
