import { describe, expect, it } from "vitest"
import { PLACEHOLDER_SLUG, paths, staticSlugParams } from "./routing"
import { formatDate, formatLanguage } from "./format"

describe("staticSlugParams", () => {
  it("emits a placeholder only when there is nothing to generate", () => {
    expect(staticSlugParams([])).toEqual([{ slug: PLACEHOLDER_SLUG }])
    expect(staticSlugParams(["a"])).toEqual([{ slug: "a" }])
  })

  it("builds trailing-slash paths", () => {
    expect(paths.spot("a")).toBe("/spots/a/")
    expect(paths.area("tokyo")).toBe("/areas/tokyo/")
  })
})

describe("format", () => {
  it("formats dates on the Japan calendar", () => {
    expect(formatDate("2026-03-01")).toBe("2026年3月1日")
    expect(formatDate("2026-02-28T16:00:00Z")).toBe("2026年3月1日")
  })

  it("names languages without implying nationality", () => {
    expect(formatLanguage("en")).toBe("英語")
    expect(formatLanguage("zh-Hant")).toMatch(/中国語/)
  })
})
