import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import { createPublicDataset } from "@/lib/data/public-dataset"
import { buildSpotView, listSpotSummaries } from "@/lib/data/spot-view"
import { NOW, loadFixtures } from "@/lib/data/__tests__/helpers"
import { SpotDetail } from "./spot-detail"
import { SpotIndex } from "./spot-index"

const previewView = (slug: string) =>
  buildSpotView(
    createPublicDataset(loadFixtures(), NOW, { preview: true }),
    slug
  )!

describe("preview badges", () => {
  it("下書きの Spot の見出しに「未公開」を付ける", () => {
    render(<SpotDetail view={previewView("fx-spot-c")} />)
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "未公開"
    )
  })

  it("公開済みの Spot には付けず、未承認の記述・未確認の実用情報に印を付ける", () => {
    render(<SpotDetail view={previewView("fx-spot-a")} />)
    expect(screen.getByRole("heading", { level: 1 })).not.toHaveTextContent(
      "未公開"
    )
    const evidence = screen.getByRole("region", {
      name: "確認できた体験の記述",
    })
    expect(within(evidence).getAllByText("未承認").length).toBeGreaterThan(0)
    const visit = screen.getByRole("region", { name: "訪問のための情報" })
    expect(within(visit).getByText("未確認")).toBeInTheDocument()
    expect(within(visit).getByText(/確認日なし/)).toBeInTheDocument()
  })

  it("本番表示では印を出さない", () => {
    const view = buildSpotView(
      createPublicDataset(loadFixtures(), NOW),
      "fx-spot-a"
    )!
    render(<SpotDetail view={view} />)
    expect(screen.queryByText("未承認")).not.toBeInTheDocument()
    expect(screen.queryByText("未確認")).not.toBeInTheDocument()
    expect(screen.queryByText("未公開")).not.toBeInTheDocument()
  })

  it("一覧でも未公開の Spot に印を付ける", () => {
    const items = listSpotSummaries(
      createPublicDataset(loadFixtures(), NOW, { preview: true })
    )
    render(<SpotIndex items={items} />)
    const draft = screen.getByRole("link", { name: "【架空】fx-spot-c" })
    expect(draft.closest("li")).toHaveTextContent("未公開")
  })
})
