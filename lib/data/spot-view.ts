import {
  type PublicDataset,
  type PublicSpotFact,
  evidenceForSpot,
  factsForSpot,
  spotsInArea,
} from "./public-dataset"
import { type NearbySpot, findNearbySpots } from "./geo"
import { type SpotCard, toSpotCard } from "./spot-card"
import { isFactShownAsCurrent } from "./spot-fact"
import type {
  Area,
  Article,
  AspectTag,
  Genre,
  Image,
  ReviewEvidence,
  Route,
  Source,
  Spot,
  Theme,
} from "./schema"

export type EvidenceView = ReviewEvidence & {
  source: Source
  aspectTags: AspectTag[]
}

export type SpotView = {
  spot: Spot
  /** From the root area down to the spot's own area. */
  areaPath: Area[]
  genres: Genre[]
  themes: Theme[]
  coverImage: Image | null
  evidence: EvidenceView[]
  /** Experience values mentioned in at least one published evidence. No counts. */
  mentionedAspectTags: AspectTag[]
  /** Facts that may be shown as present-day info (`current` / `needsRecheck`). */
  facts: PublicSpotFact[]
  /** Sources behind the editorial background text. */
  backgroundSources: Source[]
  /** All sources shown on the page (evidence and background), de-duplicated. */
  sources: Source[]
  articles: Article[]
  routes: Route[]
  /** Other public spots within a straight-line radius. */
  nearby: NearbySpot[]
  /** Other public spots in the same municipality, then the same prefecture. */
  sameArea: Spot[]
  /** The same spots as cards. */
  sameAreaCards: SpotCard[]
  /** Latest check date across evidence, sources and shown facts. */
  lastCheckedAt: string | null
  /** Preview mode only: records on this page that are not public yet. */
  previewOnlyIds: ReadonlySet<string>
}

export const SAME_AREA_LIMIT = 6

/**
 * Other spots in the same area, widening to the parent areas up to the
 * prefecture. Within an area the list starts after the spot itself and wraps
 * around, so links are spread evenly and nothing reads as a ranking.
 */
export const findSameAreaSpots = (
  pub: PublicDataset,
  spot: Spot,
  excludedIds: ReadonlySet<string> = new Set()
): Spot[] => {
  const areas = [
    pub.areaTree.byId.get(spot.areaId),
    ...pub.areaTree.ancestorsOf(spot.areaId).reverse(),
  ].filter((a): a is Area => !!a && a.areaType !== "country")
  const found = new Map<string, Spot>()
  for (const area of areas) {
    const spots = spotsInArea(pub, area.id)
    const start = spots.findIndex((s) => s.id === spot.id) + 1
    for (const s of [...spots.slice(start), ...spots.slice(0, start)]) {
      if (found.size >= SAME_AREA_LIMIT) return [...found.values()]
      if (s.id !== spot.id && !excludedIds.has(s.id)) found.set(s.id, s)
    }
  }
  return [...found.values()]
}

const latest = (dates: (string | null)[]) =>
  dates
    .filter((d): d is string => d !== null)
    .sort()
    .at(-1) ?? null

export const findPublicSpot = (pub: PublicDataset, slug: string) =>
  pub.spots.find((s) => s.slug === slug)

/** Everything the spot page needs, built from public data only. */
export const buildSpotView = (
  pub: PublicDataset,
  slug: string
): SpotView | null => {
  const spot = findPublicSpot(pub, slug)
  if (!spot) return null

  const sourcesById = new Map(pub.sources.map((s) => [s.id, s]))
  const tagsById = new Map(pub.aspectTags.map((t) => [t.id, t]))

  const evidence: EvidenceView[] = evidenceForSpot(pub, spot.id)
    .map((ev) => ({
      ...ev,
      source: sourcesById.get(ev.sourceId)!,
      aspectTags: ev.aspectTagIds.flatMap((id) => tagsById.get(id) ?? []),
    }))
    .sort((a, b) =>
      (b.source.publishedAt ?? "").localeCompare(a.source.publishedAt ?? "")
    )

  const mentioned = new Set(evidence.flatMap((ev) => ev.aspectTagIds))
  const backgroundSources = (spot.background?.sourceIds ?? []).flatMap(
    (id) => sourcesById.get(id) ?? []
  )
  const sources = [
    ...new Map(
      [...evidence.map((ev) => ev.source), ...backgroundSources].map((s) => [
        s.id,
        s,
      ])
    ).values(),
  ]
  // Preview also lists facts that were never checked, marked as unverified.
  const facts = factsForSpot(pub, spot.id).filter(
    (f) =>
      isFactShownAsCurrent(f.status) ||
      (pub.preview !== null && f.status === "unverified")
  )
  const areaPath = [
    ...pub.areaTree.ancestorsOf(spot.areaId),
    pub.areaTree.byId.get(spot.areaId),
  ].filter((a): a is Area => !!a)

  const nearby = findNearbySpots(spot, pub.spots)
  const sameArea = findSameAreaSpots(
    pub,
    spot,
    new Set(nearby.map((n) => n.spot.id))
  )

  return {
    spot,
    areaPath,
    genres: pub.genres.filter((g) => spot.genreIds.includes(g.id)),
    themes: pub.themes.filter((t) => spot.themeIds.includes(t.id)),
    coverImage: pub.images.find((i) => i.id === spot.coverImageId) ?? null,
    evidence,
    mentionedAspectTags: pub.aspectTags.filter((t) => mentioned.has(t.id)),
    facts,
    backgroundSources,
    sources,
    articles: pub.articles.filter((a) =>
      a.spotRefs.some((r) => r.spotId === spot.id)
    ),
    routes: pub.routes.filter((r) => r.stops.some((s) => s.spotId === spot.id)),
    nearby,
    sameArea,
    sameAreaCards: sameArea.map((s) => toSpotCard(summarizeSpot(pub, s))),
    lastCheckedAt: latest([
      ...evidence.map((ev) => ev.checkedAt),
      ...sources.map((s) => s.checkedAt),
      ...facts.map((f) => f.checkedAt),
    ]),
    previewOnlyIds: pub.preview?.previewOnlyIds ?? new Set(),
  }
}

const summarizeSpot = (pub: PublicDataset, spot: Spot) => ({
  spot,
  areaPath: [
    ...pub.areaTree.ancestorsOf(spot.areaId),
    pub.areaTree.byId.get(spot.areaId),
  ].filter((a): a is Area => !!a),
  coverImage: pub.images.find((i) => i.id === spot.coverImageId) ?? null,
  /** Preview mode only: the spot is not public yet. */
  previewOnly: pub.preview?.previewOnlyIds.has(spot.id) ?? false,
  /** Experience values mentioned in this spot's public evidence. */
  aspectTagIds: [
    ...new Set(evidenceForSpot(pub, spot.id).flatMap((ev) => ev.aspectTagIds)),
  ],
})

export type SpotSummary = ReturnType<typeof summarizeSpot>

/** Spots for the index page, ordered by area then name. */
export const listSpotSummaries = (pub: PublicDataset) => {
  const areaOrder = new Map(pub.areas.map((a, i) => [a.id, i]))
  return [...pub.spots]
    .sort(
      (a, b) =>
        (areaOrder.get(a.areaId) ?? 0) - (areaOrder.get(b.areaId) ?? 0) ||
        a.name.localeCompare(b.name, "ja")
    )
    .map((spot) => summarizeSpot(pub, spot))
}

/** Cards for listing pages; `spots` narrows them, keeping the list order. */
export const listSpotCards = (
  pub: PublicDataset,
  spots: Spot[] = pub.spots
): SpotCard[] => {
  const ids = new Set(spots.map((s) => s.id))
  return listSpotSummaries(pub)
    .filter((i) => ids.has(i.spot.id))
    .map(toSpotCard)
}
