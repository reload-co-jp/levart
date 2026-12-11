import type { PublicDataset } from "./public-dataset"
import type { AspectTag, ReviewEvidence, Source, Spot } from "./schema"

export type ReviewEvidenceItem = ReviewEvidence & {
  spot: Spot
  aspectTags: AspectTag[]
}

export type ReviewSourceView = {
  source: Source
  /** Public evidence taken from this source, ordered by spot name. */
  evidence: ReviewEvidenceItem[]
}

/**
 * Sources that back at least one public ReviewEvidence, newest first.
 * Background-only sources (official pages etc.) are not listed here.
 * No counts or scores are derived: the list is an index of what was read.
 */
export const listReviewSources = (pub: PublicDataset): ReviewSourceView[] => {
  const spotsById = new Map(pub.spots.map((s) => [s.id, s]))
  const tagsById = new Map(pub.aspectTags.map((t) => [t.id, t]))
  const bySource = new Map<string, ReviewEvidenceItem[]>()
  for (const ev of pub.reviewEvidence) {
    const spot = spotsById.get(ev.spotId)
    if (!spot) continue
    const items = bySource.get(ev.sourceId) ?? []
    items.push({
      ...ev,
      spot,
      aspectTags: ev.aspectTagIds.flatMap((id) => tagsById.get(id) ?? []),
    })
    bySource.set(ev.sourceId, items)
  }
  return pub.sources
    .filter((source) => bySource.has(source.id))
    .map((source) => ({
      source,
      evidence: bySource
        .get(source.id)!
        .sort((a, b) => a.spot.name.localeCompare(b.spot.name, "ja")),
    }))
    .sort(
      (a, b) =>
        (b.source.publishedAt ?? "").localeCompare(
          a.source.publishedAt ?? ""
        ) || a.source.title.localeCompare(b.source.title, "ja")
    )
}
