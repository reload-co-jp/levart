// @vitest-environment node
import { describe, expect, it } from "vitest"
import { createPublicDataset } from "../public-dataset"
import { listReviewSources } from "../review-view"
import { NOW, loadFixtures } from "./helpers"

describe("listReviewSources", () => {
  it("lists only sources behind public evidence, with their spots", () => {
    const list = listReviewSources(createPublicDataset(loadFixtures(), NOW))
    expect(list.map((v) => v.source.id)).toEqual(["fx-src-approved"])
    expect(list[0].evidence.map((e) => [e.id, e.spot.id])).toEqual([
      ["fx-ev-public", "fx-spot-published"],
    ])
  })

  it("is empty when no evidence is public", () => {
    const ds = loadFixtures()
    ds.reviewEvidence = []
    expect(listReviewSources(createPublicDataset(ds, NOW))).toEqual([])
  })
})
