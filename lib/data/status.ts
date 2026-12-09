/**
 * A report for editors: how many records are in each status, and which
 * records need attention before or after publishing. Read-only; the rules
 * themselves stay in visibility.ts and spot-fact.ts.
 */
import { factTypeLabels } from "../format"
import { type Dataset, indexById } from "./dataset"
import { getFactStatus } from "./spot-fact"
import {
  isEvidencePublic,
  isImagePublic,
  isSourceUsable,
  isSpotPublic,
} from "./visibility"

export type StatusCount = {
  entity: string
  total: number
  byStatus: Record<string, number>
}

export type TodoItem = { id: string; label: string; message: string }

export type TodoGroup = { title: string; items: TodoItem[] }

export type DataStatus = { counts: StatusCount[]; todos: TodoGroup[] }

const countBy = <T>(entity: string, items: T[], key: (item: T) => string) => {
  const byStatus: Record<string, number> = {}
  for (const item of items) byStatus[key(item)] = (byStatus[key(item)] ?? 0) + 1
  return { entity, total: items.length, byStatus }
}

export const buildDataStatus = (ds: Dataset, now: Date): DataStatus => {
  const spotsById = indexById(ds.spots)
  const sourcesById = indexById(ds.sources)
  const imagesById = indexById(ds.images)
  const spotName = (id: string) => spotsById.get(id)?.name ?? id

  const counts: StatusCount[] = [
    countBy("spots", ds.spots, (s) => s.publicationStatus),
    countBy("articles", ds.articles, (a) => a.publicationStatus),
    countBy("routes", ds.routes, (r) => r.publicationStatus),
    countBy("sources", ds.sources, (s) => s.reviewStatus),
    countBy("reviewEvidence", ds.reviewEvidence, (e) => e.reviewStatus),
    countBy("spotFacts", ds.spotFacts, (f) => getFactStatus(f, now)),
    countBy("images", ds.images, (i) =>
      isImagePublic(i) ? "public" : i.rightsStatus
    ),
  ]

  const recheck: TodoItem[] = ds.spotFacts.flatMap((fact) => {
    const status = getFactStatus(fact, now)
    if (status !== "needsRecheck" && status !== "expired") return []
    const what = `${spotName(fact.spotId)} / ${factTypeLabels[fact.factType]}`
    return [
      {
        id: fact.id,
        label: what,
        message:
          status === "expired"
            ? `有効期限（${fact.validUntil}）を過ぎています`
            : `要再確認（確認日 ${fact.checkedAt}）`,
      },
    ]
  })

  const hiddenEvidence: TodoItem[] = ds.reviewEvidence.flatMap((e) => {
    const spot = spotsById.get(e.spotId)
    if (e.reviewStatus !== "approved" || !spot || !isSpotPublic(spot)) return []
    if (isEvidencePublic(e, { spotsById, sourcesById })) return []
    return [
      {
        id: e.id,
        label: spot.name,
        message: `出典 ${e.sourceId} が approved ではないため表示されません`,
      },
    ]
  })

  const spotTodos: TodoItem[] = []
  for (const spot of ds.spots) {
    if (spot.publicationStatus === "archived") continue
    const missing: string[] = []
    if (spot.overview === null) missing.push("overview（概要）")
    const hasEvidence = ds.reviewEvidence.some((e) => {
      const source = sourcesById.get(e.sourceId)
      return (
        e.spotId === spot.id &&
        e.reviewStatus === "approved" &&
        !!source &&
        isSourceUsable(source)
      )
    })
    if (!hasEvidence) missing.push("承認済みの体験の記述")
    if (spot.coverImageId !== null) {
      const image = imagesById.get(spot.coverImageId)
      if (!image || !isImagePublic(image)) missing.push("表示できるカバー画像")
    }
    if (missing.length > 0) {
      spotTodos.push({
        id: spot.id,
        label: `${spot.name}（${spot.publicationStatus}）`,
        message: `${missing.join("・")}がありません`,
      })
    }
  }

  const referencedSourceIds = new Set([
    ...ds.reviewEvidence.map((e) => e.sourceId),
    ...ds.spots.flatMap((s) => s.background?.sourceIds ?? []),
    ...ds.articles.flatMap((a) => a.sourceIds),
  ])
  const unreviewedSources: TodoItem[] = ds.sources
    .filter(
      (s) => s.reviewStatus === "unreviewed" && referencedSourceIds.has(s.id)
    )
    .map((s) => ({ id: s.id, label: s.title, message: "確認待ち" }))

  const undisclosed: TodoItem[] = ds.articles
    .filter(
      (a) =>
        a.publicationStatus !== "archived" && a.commercialDisclosure === null
    )
    .map((a) => ({
      id: a.id,
      label: a.title,
      message: "commercialDisclosure が未記入のため公開できません",
    }))

  return {
    counts,
    todos: [
      { title: "再確認が必要な実用情報", items: recheck },
      {
        title: "出典が未承認のため表示されない体験の記述",
        items: hiddenEvidence,
      },
      { title: "Spot の不足項目", items: spotTodos },
      { title: "参照されている未確認の出典", items: unreviewedSources },
      { title: "商業的関係が未記入の記事", items: undisclosed },
    ],
  }
}
