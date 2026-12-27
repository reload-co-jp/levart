import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import { createPublicDataset } from "@/lib/data/public-dataset"
import { buildSpotView } from "@/lib/data/spot-view"
import { NOW, loadFixtures } from "@/lib/data/__tests__/helpers"
import { spotJsonLd } from "@/lib/structured-data"
import { SpotDetail } from "./spot-detail"

const viewFor = (
  slug: string,
  mutate?: (ds: ReturnType<typeof loadFixtures>) => void
) => {
  const ds = loadFixtures()
  mutate?.(ds)
  return buildSpotView(createPublicDataset(ds, NOW), slug)!
}

describe("SpotDetail", () => {
  it("renders a single h1 with the spot name", () => {
    render(<SpotDetail view={viewFor("fx-spot-a")} />)
    const h1s = screen.getAllByRole("heading", { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveTextContent("【架空】fx-spot-a")
  })

  it("shows attributed evidence with a disclaimer", () => {
    render(<SpotDetail view={viewFor("fx-spot-a")} />)
    const section = screen.getByRole("region", { name: "確認できた体験の記述" })
    expect(
      within(section).getByText(
        /旅行者全体の評価や人気を示すものではありません/
      )
    ).toBeInTheDocument()
    expect(
      within(section).getByText("投稿者自身の体験・訪問")
    ).toBeInTheDocument()
    expect(within(section).getByText(/原文: 英語/)).toBeInTheDocument()
    expect(
      within(section).getByRole("link", {
        name: "【架空】出典 fx-src-approved",
      })
    ).toHaveAttribute("href", "https://example.com/fx-src-approved")
  })

  it("omits the evidence section entirely when there is none", () => {
    render(<SpotDetail view={viewFor("fx-spot-b")} />)
    expect(
      screen.queryByRole("region", { name: "確認できた体験の記述" })
    ).toBeNull()
    expect(
      screen.getByText("公式情報で確認できた実用情報は、まだ掲載していません。")
    ).toBeInTheDocument()
  })

  it("marks facts that need re-checking", () => {
    render(<SpotDetail view={viewFor("fx-spot-a")} />)
    const visit = screen.getByRole("region", { name: "料金・営業時間" })
    expect(within(visit).getAllByText("要再確認")).toHaveLength(1)
    expect(within(visit).getByText(/最終確認 2026年1月1日/)).toBeInTheDocument()
    expect(within(visit).getByText(/確認 2026年11月1日/)).toBeInTheDocument()
  })

  it("names removed sources without linking them", () => {
    const view = viewFor("fx-spot-a", (ds) => {
      ds.sources[0].availability = "removed"
    })
    render(<SpotDetail view={view} />)
    expect(screen.queryByRole("link", { name: /fx-src-approved/ })).toBeNull()
    expect(
      screen.getAllByText(/現在は削除されています/).length
    ).toBeGreaterThan(0)
  })

  it("credits the cover image", () => {
    render(<SpotDetail view={viewFor("fx-spot-a")} />)
    expect(screen.getByAltText("【架空】テスト画像")).toHaveAttribute(
      "width",
      "1200"
    )
    expect(screen.getByAltText("【架空】テスト画像")).toHaveAttribute(
      "src",
      "/images/fx-img-cleared.jpg"
    )
    expect(
      screen.getByText("【架空】クレジット（【架空】個別許諾）")
    ).toBeInTheDocument()
  })
})

describe("spotJsonLd", () => {
  it("uses absolute production URLs and carries no ratings", () => {
    const data = spotJsonLd(viewFor("fx-spot-a"), "https://levart.reload.co.jp")
    expect(data.url).toBe("https://levart.reload.co.jp/spots/fx-spot-a/")
    expect(data.image).toBe(
      "https://levart.reload.co.jp/images/fx-img-cleared.jpg"
    )
    expect(data.address).toEqual({
      "@type": "PostalAddress",
      addressCountry: "JP",
      addressRegion: "【架空】テスト県",
      addressLocality: "【架空】テスト市",
    })
    expect(JSON.stringify(data)).not.toMatch(/rating|review/i)
  })
})

describe("SpotDetail related content", () => {
  it("lists its sections and links genres and breadcrumbs", () => {
    render(<SpotDetail view={viewFor("fx-spot-a")} />)
    const toc = screen.getByRole("navigation", { name: "このページの内容" })
    for (const link of within(toc).getAllByRole("link")) {
      const id = link.getAttribute("href")!.slice(1)
      expect(document.getElementById(id)).toHaveTextContent(link.textContent!)
    }
    expect(screen.getByRole("link", { name: "【架空】自然" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/genres\/fx-nature\/?$/)
    )
    const crumbs = screen.getByRole("navigation", { name: "パンくずリスト" })
    expect(within(crumbs).getByText("【架空】fx-spot-a")).toHaveAttribute(
      "aria-current",
      "page"
    )
  })

  it("links areas, nearby spots, articles and routes", () => {
    render(<SpotDetail view={viewFor("fx-spot-a")} />)
    expect(
      screen.getByRole("link", { name: "【架空】テスト県" })
    ).toHaveAttribute("href", expect.stringMatching(/^\/areas\/fx-pref\/?$/))
    expect(
      screen.getByRole("region", { name: "周辺のスポット" })
    ).toHaveTextContent("直線距離")
    expect(
      screen.getByRole("region", { name: "この場所を扱う記事" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "この場所を含むルート" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "OpenStreetMap" })
    ).toBeInTheDocument()
  })
})

describe("SpotDetail editorial text", () => {
  it("separates overview, editorial perspective and background", () => {
    render(<SpotDetail view={viewFor("fx-spot-a")} />)
    const overview = screen.getByRole("region", { name: "概要" })
    expect(overview.querySelectorAll("p")).toHaveLength(2)
    const perspective = screen.getByRole("region", { name: "編集部の視点" })
    expect(perspective).toHaveTextContent("編集部による解釈です")
    const background = screen.getByRole("region", { name: "背景" })
    expect(
      within(background).getByRole("link", { name: "【架空】自治体の資料" })
    ).toBeInTheDocument()
  })

  it("omits editorial sections that are not written", () => {
    render(<SpotDetail view={viewFor("fx-spot-b")} />)
    expect(screen.getByRole("region", { name: "概要" })).toBeInTheDocument()
    expect(screen.queryByRole("region", { name: "編集部の視点" })).toBeNull()
    expect(screen.queryByRole("region", { name: "背景" })).toBeNull()
  })
})
