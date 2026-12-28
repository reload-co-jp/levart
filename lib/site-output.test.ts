// @vitest-environment node
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { createPublicDataset } from "./data/public-dataset"
import { NOW, loadFixtures } from "./data/__tests__/helpers"
import { extractInternalTargets, findBrokenLinks } from "./link-check"
import { buildSitemap } from "./sitemap"

describe("buildSitemap", () => {
  it("lists public pages with absolute production URLs", () => {
    const urls = buildSitemap(
      createPublicDataset(loadFixtures(), NOW),
      "https://levart.reload.co.jp"
    ).map((e) => e.url)
    expect(urls).toContain("https://levart.reload.co.jp/spots/fx-spot-a/")
    expect(urls).toContain("https://levart.reload.co.jp/areas/fx-city/")
    expect(urls).toContain("https://levart.reload.co.jp/genres/fx-nature/")
    expect(urls).toContain(
      "https://levart.reload.co.jp/articles/fx-article-published/"
    )
    expect(urls).not.toContain("https://levart.reload.co.jp/spots/fx-spot-c/") // draft
    expect(urls).not.toContain("https://levart.reload.co.jp/areas/fx-empty/") // no content
    expect(urls.some((u) => u.endsWith("/_/"))).toBe(false)
    expect(urls).toContain("https://levart.reload.co.jp/privacy/")
    expect(new Set(urls).size).toBe(urls.length)
  })
})

describe("buildSitemap listing pages and images", () => {
  const site = "https://levart.reload.co.jp"

  it("excludes listing pages without content", () => {
    const pub = createPublicDataset(loadFixtures(), NOW)
    const urls = buildSitemap({ ...pub, routes: [], themes: [] }, site).map(
      (e) => e.url
    )
    expect(urls).not.toContain(`${site}/routes/`)
    expect(urls).not.toContain(`${site}/themes/`)
    expect(buildSitemap(pub, site).map((e) => e.url)).toContain(
      `${site}/routes/`
    )
  })

  it("excludes the country page and areas with a single entry", () => {
    const pub = { ...createPublicDataset(loadFixtures(), NOW), articles: [] }
    const urls = buildSitemap(pub, site).map((e) => e.url)
    expect(urls).toContain(`${site}/areas/fx-pref/`)
    expect(urls).not.toContain(`${site}/areas/fx-country/`)
    expect(urls).not.toContain(`${site}/areas/fx-town/`)
  })

  it("lists public cover images only", () => {
    const entries = buildSitemap(createPublicDataset(loadFixtures(), NOW), site)
    const entry = (slug: string) =>
      entries.find((e) => e.url === `${site}/spots/${slug}/`)
    expect(entry("fx-spot-a")?.images).toEqual([
      `${site}/images/fx-img-cleared.jpg`,
    ])
    expect(entry("fx-spot-b")).not.toHaveProperty("images")
  })
})

describe("link check", () => {
  it("extracts root-relative targets only", () => {
    expect(
      extractInternalTargets(
        '<a href="/spots/a/">x</a><a href="https://e.com/">y</a><img src="/images/b.jpg"><a href="//cdn/x">z</a><a href="/areas/c/#top">'
      ).sort()
    ).toEqual(["/areas/c/", "/images/b.jpg", "/spots/a/"])
  })

  it("extracts srcset candidates", () => {
    expect(
      extractInternalTargets(
        '<img srcSet="/images-generated/480/a.webp 480w, /images/a.jpg 1600w">'
      ).sort()
    ).toEqual(["/images-generated/480/a.webp", "/images/a.jpg"])
  })

  it("reports missing pages", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "levart-out-"))
    fs.mkdirSync(path.join(dir, "spots", "a"), { recursive: true })
    fs.writeFileSync(path.join(dir, "spots", "a", "index.html"), "")
    fs.writeFileSync(
      path.join(dir, "index.html"),
      '<a href="/spots/a/"></a><a href="/spots/b/"></a>'
    )
    expect(findBrokenLinks(dir)).toEqual([
      { page: "index.html", target: "/spots/b/" },
    ])
    fs.rmSync(dir, { recursive: true })
  })
})

describe("breadcrumbJsonLd", () => {
  it("starts at the home page with absolute URLs", async () => {
    const { breadcrumbJsonLd } = await import("./structured-data")
    const data = breadcrumbJsonLd(
      [{ name: "記事", path: "/articles/" }],
      "https://levart.reload.co.jp"
    )
    expect(data.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "levart",
        item: "https://levart.reload.co.jp/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "記事",
        item: "https://levart.reload.co.jp/articles/",
      },
    ])
  })
})
