import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { createPublicDataset } from "@/lib/data/public-dataset"
import { buildArticleView } from "@/lib/data/views"
import { NOW, loadFixtures } from "@/lib/data/__tests__/helpers"
import { renderMdx } from "@/lib/mdx"
import { articleJsonLd } from "@/lib/structured-data"
import { ArticleDetail } from "./article-detail"

const viewWith = (mutate?: (ds: ReturnType<typeof loadFixtures>) => void) => {
  const ds = loadFixtures()
  mutate?.(ds)
  return buildArticleView(createPublicDataset(ds, NOW), "fx-article-published")!
}

describe("ArticleDetail", () => {
  it("renders the MDX body under a single h1", async () => {
    const view = viewWith()
    render(
      <ArticleDetail view={view} body={await renderMdx(view.article.body)} />
    )
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
    expect(
      screen.getByRole("heading", { level: 2, name: "【架空】見出し" })
    ).toBeInTheDocument()
  })

  it("shows no disclosure label for none", () => {
    render(<ArticleDetail view={viewWith()} body={null} />)
    expect(screen.queryByText(/広告|アフィリエイト|提供/)).toBeNull()
  })

  it("labels commercial relationships", () => {
    const view = viewWith((ds) => {
      const a = ds.articles.find((x) => x.id === "fx-article-published")!
      a.commercialDisclosure = "affiliate"
      a.commercialPartner = "【架空】提携先"
    })
    render(<ArticleDetail view={view} body={null} />)
    expect(
      screen.getByText(
        "この記事にはアフィリエイトリンクが含まれます（【架空】提携先）"
      )
    ).toBeInTheDocument()
  })

  it("lists only public spots and approved sources", () => {
    render(<ArticleDetail view={viewWith()} body={null} />)
    expect(
      screen.getByRole("link", { name: "【架空】fx-spot-a" })
    ).toHaveAttribute("href", expect.stringMatching(/^\/spots\/fx-spot-a\/?$/))
    expect(screen.queryByText("【架空】fx-spot-c")).toBeNull()
    expect(screen.queryByText(/fx-src-unreviewed/)).toBeNull()
  })
})

describe("articleJsonLd", () => {
  it("describes the article without ratings", () => {
    const data = articleJsonLd(viewWith(), "https://levart.reload.co.jp")
    expect(data.url).toBe(
      "https://levart.reload.co.jp/articles/fx-article-published/"
    )
    expect(data.about).toEqual([
      {
        "@type": "TouristAttraction",
        name: "【架空】fx-spot-a",
        url: "https://levart.reload.co.jp/spots/fx-spot-a/",
      },
    ])
    expect(JSON.stringify(data)).not.toMatch(/rating/i)
  })
})
