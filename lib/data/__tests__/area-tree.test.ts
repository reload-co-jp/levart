// @vitest-environment node
import { describe, expect, it } from "vitest"
import { buildAreaTree, findAreaCycles } from "../area-tree"
import { loadFixtures } from "./helpers"

describe("area tree", () => {
  const tree = buildAreaTree(loadFixtures().areas)

  it("lists ancestors from the root", () => {
    expect(tree.ancestorsOf("fx-area-town").map((a) => a.id)).toEqual([
      "fx-area-country",
      "fx-area-pref",
      "fx-area-city",
    ])
    expect(tree.ancestorsOf("fx-area-country")).toEqual([])
  })

  it("collects descendants at any depth, including itself", () => {
    expect([...tree.descendantIdsOf("fx-area-pref")].sort()).toEqual([
      "fx-area-city",
      "fx-area-pref",
      "fx-area-town",
    ])
  })

  it("finds cycles without looping forever", () => {
    const areas = loadFixtures().areas
    areas[2].parentId = "fx-area-town" // city <-> town
    expect(findAreaCycles(areas)).toEqual(["fx-area-city", "fx-area-town"])
    expect(
      buildAreaTree(areas).ancestorsOf("fx-area-town").length
    ).toBeLessThan(5)
  })
})
