// @vitest-environment node
import { describe, expect, it } from "vitest"
import { isPreviewMode, toPreviewDataset } from "../preview"
import { createPublicDataset, isPreviewOnly } from "../public-dataset"
import { buildSpotView } from "../spot-view"
import { loadFixtures, NOW } from "./helpers"

const ids = (items: { id: string }[]) => items.map((i) => i.id)

describe("preview mode", () => {
  it("本番ビルドやテストでは有効にならない", () => {
    expect(process.env.NODE_ENV).not.toBe("development")
    expect(isPreviewMode()).toBe(false)
  })

  it("preview なしでは従来どおり（preview は null）", () => {
    const pub = createPublicDataset(loadFixtures(), NOW)
    expect(pub.preview).toBeNull()
    expect(ids(pub.spots)).not.toContain("fx-spot-draft")
  })

  it("下書きの Spot・未承認の記述も表示し、プレビュー限定として印を付ける", () => {
    const pub = createPublicDataset(loadFixtures(), NOW, { preview: true })
    expect(ids(pub.spots)).toContain("fx-spot-draft")
    expect(isPreviewOnly(pub, "fx-spot-draft")).toBe(true)
    expect(isPreviewOnly(pub, "fx-spot-published")).toBe(false)

    expect(ids(pub.reviewEvidence)).toContain("fx-ev-unusable-source")
    expect(isPreviewOnly(pub, "fx-ev-unusable-source")).toBe(true)
    expect(isPreviewOnly(pub, "fx-src-unreviewed")).toBe(true)
  })

  it("商業的関係が未記入の記事も表示する（本番では非公開のまま）", () => {
    const ds = loadFixtures()
    expect(ids(createPublicDataset(ds, NOW).articles)).not.toContain(
      "fx-article-draft"
    )
    const pub = createPublicDataset(ds, NOW, { preview: true })
    expect(ids(pub.articles)).toContain("fx-article-draft")
    expect(isPreviewOnly(pub, "fx-article-draft")).toBe(true)
  })

  it("archived・rejected と、権利未確認の画像は表示しない", () => {
    const ds = loadFixtures()
    ds.spots.find((s) => s.id === "fx-spot-draft")!.publicationStatus =
      "archived"
    ds.reviewEvidence[0].reviewStatus = "rejected"
    const pub = createPublicDataset(ds, NOW, { preview: true })
    expect(ids(pub.spots)).not.toContain("fx-spot-draft")
    expect(ids(pub.reviewEvidence)).not.toContain(ds.reviewEvidence[0].id)
    expect(ids(pub.images)).not.toContain("fx-img-unconfirmed")
  })

  it("確認日のない実用情報は unverified のままプレビューにだけ並ぶ", () => {
    const ds = loadFixtures()
    const unverified = ds.spotFacts.find(
      (f) => f.reviewStatus !== "approved" || f.checkedAt === null
    )!
    const spot = ds.spots.find((s) => s.id === unverified.spotId)!
    unverified.checkedAt = null
    expect(
      toPreviewDataset(ds).spotFacts.find((f) => f.id === unverified.id)!
        .checkedAt
    ).toBeNull()

    const prod = createPublicDataset(ds, NOW)
    const prodView = buildSpotView(prod, spot.slug)
    expect(prodView?.facts.map((f) => f.id) ?? []).not.toContain(unverified.id)

    const view = buildSpotView(
      createPublicDataset(ds, NOW, { preview: true }),
      spot.slug
    )!
    const fact = view.facts.find((f) => f.id === unverified.id)!
    expect(fact.status).toBe("unverified")
    expect(view.previewOnlyIds.has(unverified.id)).toBe(true)
  })

  it("元のデータを変更しない", () => {
    const ds = loadFixtures()
    const before = JSON.stringify(ds)
    createPublicDataset(ds, NOW, { preview: true })
    expect(JSON.stringify(ds)).toBe(before)
  })
})
