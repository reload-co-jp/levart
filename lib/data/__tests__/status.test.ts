// @vitest-environment node
import { describe, expect, it } from "vitest"
import { buildDataStatus } from "../status"
import { emptyDataset } from "../dataset"
import { loadFixtures, NOW } from "./helpers"

const idsOf = (title: string, ds = loadFixtures()) =>
  buildDataStatus(ds, NOW)
    .todos.find((g) => g.title === title)!
    .items.map((i) => i.id)

describe("buildDataStatus", () => {
  it("空のデータでは件数 0・要対応なし", () => {
    const status = buildDataStatus(emptyDataset(), NOW)
    expect(status.counts.every((c) => c.total === 0)).toBe(true)
    expect(status.todos.every((g) => g.items.length === 0)).toBe(true)
  })

  it("状態ごとの件数を数える（実用情報は表示上の状態で数える）", () => {
    const counts = buildDataStatus(loadFixtures(), NOW).counts
    expect(counts.find((c) => c.entity === "spotFacts")!.byStatus).toEqual({
      current: 1,
      needsRecheck: 1,
      unverified: 1,
    })
    expect(counts.find((c) => c.entity === "images")!.byStatus).toEqual({
      public: 1,
      unconfirmed: 1,
    })
  })

  it("再確認が必要・期限切れの実用情報を挙げる", () => {
    expect(idsOf("再確認が必要な実用情報")).toEqual(["fx-fact-stale"])
    const ds = loadFixtures()
    const current = ds.spotFacts.find(
      (f) => f.id !== "fx-fact-stale" && f.reviewStatus === "approved"
    )!
    current.validUntil = "2026-11-01"
    expect(idsOf("再確認が必要な実用情報", ds)).toContain(current.id)
  })

  it("出典が未承認で隠れている体験の記述を挙げる", () => {
    expect(idsOf("出典が未承認のため表示されない体験の記述")).toEqual([
      "fx-ev-unusable-source",
    ])
  })

  it("Spot の不足項目・未確認の出典・未記入の商業的関係を挙げる", () => {
    expect(idsOf("Spot の不足項目")).toEqual(["fx-spot-city", "fx-spot-draft"])
    expect(idsOf("参照されている未確認の出典")).toEqual(["fx-src-unreviewed"])
    expect(idsOf("商業的関係が未記入の記事")).toEqual(["fx-article-draft"])
  })

  it("archived は不足項目の対象外", () => {
    const ds = loadFixtures()
    ds.spots.find((s) => s.id === "fx-spot-draft")!.publicationStatus =
      "archived"
    expect(idsOf("Spot の不足項目", ds)).toEqual(["fx-spot-city"])
  })
})
