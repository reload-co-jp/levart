import { type PublicDataset, areasWithContent } from "./public-dataset"
import type { Area } from "./schema"
import {
  experienceTypeLabels,
  firsthandLabels,
  formatLanguage,
  sentimentLabels,
  sourceTypeLabels,
  spotTypeLabels,
} from "../format"

/**
 * Counts of what levart has checked and published. Rows keep a fixed order
 * (master order, enum order or name), never sorted by count, and no ratios,
 * averages or scores are derived: the figures describe the dataset only.
 */
export type CountRow = {
  key: string
  label: string
  count: number
  /** Internal page for the row, when one exists. */
  areaSlug?: string
}

export type TagRow = {
  key: string
  label: string
  evidenceCount: number
  spotCount: number
}

export type SiteStats = {
  overview: {
    spots: number
    articles: number
    /** Spots with at least one public review evidence. */
    spotsWithEvidence: number
    /** Sources that back at least one public review evidence. */
    reviewSources: number
    evidence: number
  }
  sources: {
    byType: CountRow[]
    byPlatform: CountRow[]
    byLanguage: CountRow[]
    byYear: CountRow[]
  }
  evidence: {
    byFirsthand: CountRow[]
    byExperienceType: CountRow[]
    bySentiment: CountRow[]
  }
  aspectTags: TagRow[]
  spots: {
    byPrefecture: CountRow[]
    byGenre: CountRow[]
    bySpotType: CountRow[]
  }
}

const countBy = <T>(items: T[], keyOf: (item: T) => string) => {
  const counts = new Map<string, number>()
  for (const item of items) {
    const key = keyOf(item)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}

/** Rows in the order of `labels`, leaving out categories with no items. */
const enumRows = <K extends string>(
  counts: Map<string, number>,
  labels: Record<K, string>
): CountRow[] =>
  (Object.keys(labels) as K[])
    .filter((key) => counts.has(key))
    .map((key) => ({ key, label: labels[key], count: counts.get(key)! }))

const byLabel = (a: CountRow, b: CountRow) =>
  a.label.localeCompare(b.label, "ja")

const UNKNOWN = "unknown"

export const buildSiteStats = (pub: PublicDataset): SiteStats => {
  const evidence = pub.reviewEvidence
  const reviewSourceIds = new Set(evidence.map((ev) => ev.sourceId))
  const reviewSources = pub.sources.filter((s) => reviewSourceIds.has(s.id))

  const yearCounts = countBy(
    reviewSources,
    (s) => s.publishedAt?.slice(0, 4) ?? UNKNOWN
  )
  const byYear = [...yearCounts.keys()]
    .filter((key) => key !== UNKNOWN)
    .sort()
    .map((key) => ({ key, label: `${key}年`, count: yearCounts.get(key)! }))
  if (yearCounts.has(UNKNOWN)) {
    byYear.push({
      key: UNKNOWN,
      label: "公開日不明",
      count: yearCounts.get(UNKNOWN)!,
    })
  }

  const tagRows: TagRow[] = pub.aspectTags
    .map((tag) => {
      const withTag = evidence.filter((ev) => ev.aspectTagIds.includes(tag.id))
      return {
        key: tag.id,
        label: tag.name,
        evidenceCount: withTag.length,
        spotCount: new Set(withTag.map((ev) => ev.spotId)).size,
      }
    })
    .filter((row) => row.evidenceCount > 0)

  // A spot is counted under the prefecture it lies in (or its own area when
  // it is not inside a prefecture).
  const prefectureOf = (areaId: string): Area | undefined => {
    const path = [
      ...pub.areaTree.ancestorsOf(areaId),
      pub.areaTree.byId.get(areaId),
    ].filter((a): a is Area => !!a)
    return path.find((a) => a.areaType === "prefecture") ?? path.at(-1)
  }
  const prefectureCounts = new Map<string, number>()
  for (const spot of pub.spots) {
    const area = prefectureOf(spot.areaId)
    if (!area) continue
    prefectureCounts.set(area.id, (prefectureCounts.get(area.id) ?? 0) + 1)
  }
  const areaPages = new Set(areasWithContent(pub).map((a) => a.id))
  const byPrefecture = pub.areas
    .filter((a) => prefectureCounts.has(a.id))
    .map((a) => ({
      key: a.id,
      label: a.name,
      count: prefectureCounts.get(a.id)!,
      ...(areaPages.has(a.id) && { areaSlug: a.slug }),
    }))

  return {
    overview: {
      spots: pub.spots.length,
      articles: pub.articles.length,
      spotsWithEvidence: new Set(evidence.map((ev) => ev.spotId)).size,
      reviewSources: reviewSources.length,
      evidence: evidence.length,
    },
    sources: {
      byType: enumRows(
        countBy(reviewSources, (s) => s.sourceType),
        sourceTypeLabels
      ),
      byPlatform: [...countBy(reviewSources, (s) => s.platform)]
        .map(([key, count]) => ({ key, label: key, count }))
        .sort(byLabel),
      byLanguage: [...countBy(reviewSources, (s) => s.language)]
        .map(([key, count]) => ({ key, label: formatLanguage(key), count }))
        .sort(byLabel),
      byYear,
    },
    evidence: {
      byFirsthand: enumRows(
        countBy(evidence, (ev) => ev.firsthandStatus),
        firsthandLabels
      ),
      byExperienceType: enumRows(
        countBy(evidence, (ev) => ev.experienceType),
        experienceTypeLabels
      ),
      bySentiment: enumRows(
        countBy(evidence, (ev) => ev.sentiment),
        sentimentLabels
      ),
    },
    aspectTags: tagRows,
    spots: {
      byPrefecture,
      byGenre: pub.genres
        .map((g) => ({
          key: g.id,
          label: g.name,
          count: pub.spots.filter((s) => s.genreIds.includes(g.id)).length,
        }))
        .filter((row) => row.count > 0),
      bySpotType: enumRows(
        countBy(pub.spots, (s) => s.spotType),
        spotTypeLabels
      ),
    },
  }
}
