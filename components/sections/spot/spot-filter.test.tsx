import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { createPublicDataset } from "@/lib/data/public-dataset"
import { listSpotCards } from "@/lib/data/spot-view"
import { NOW, loadFixtures } from "@/lib/data/__tests__/helpers"
import { SpotFilter } from "./spot-filter"

describe("SpotFilter", () => {
  const items = listSpotCards(createPublicDataset(loadFixtures(), NOW))
  const setup = () =>
    render(
      <SpotFilter
        items={items}
        genres={[{ id: "fx-genre-nature", name: "【架空】自然" }]}
        aspectTags={[{ id: "quietness", name: "【架空】静けさ" }]}
      />
    )

  it("shows everything by default", () => {
    setup()
    expect(
      screen.getByRole("heading", { level: 2, name: "【架空】テスト県" })
    ).toBeInTheDocument()
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2)
  })

  it("filters by experience value from public evidence", () => {
    setup()
    fireEvent.click(screen.getByRole("button", { name: "【架空】静けさ" }))
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)
    ).toEqual(["【架空】fx-spot-a"])
    expect(
      screen.getByRole("button", { name: "【架空】静けさ" })
    ).toHaveAttribute("aria-pressed", "true")
  })
})
