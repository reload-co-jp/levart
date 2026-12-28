import { describe, expect, it } from "vitest"
import { placeLabels } from "./position-sketch"

const at = (id: string, x: number, y: number) => ({
  id,
  text: "五文字の名",
  x,
  y,
})

describe("placeLabels", () => {
  it("puts labels on the free side", () => {
    const labels = placeLabels([at("a", 300, 100), at("b", 310, 105)])
    expect(labels.get("a")?.anchor).toBe("start")
    expect(labels.get("b")?.anchor).toBe("end")
  })

  it("leaves out labels that fit nowhere, keeping the highlighted one", () => {
    const labels = placeLabels(
      [at("a", 300, 100), at("b", 301, 100), at("c", 302, 100)],
      "c"
    )
    expect(labels.get("c")).not.toBeNull()
    expect([...labels.values()].filter((l) => l === null)).toHaveLength(1)
  })

  it("keeps labels inside the drawing", () => {
    expect(placeLabels([at("a", 620, 100)]).get("a")?.anchor).toBe("end")
  })
})
