/**
 * The single definition of what may be published. Pages must use these
 * helpers (via public-dataset.ts) instead of checking statuses themselves.
 */
import type {
  Article,
  Image,
  ReviewEvidence,
  Route,
  Source,
  Spot,
} from "./schema"

export const isSpotPublic = (spot: Spot) =>
  spot.publicationStatus === "published"

/** A source whose check is complete and may back published content. */
export const isSourceUsable = (source: Source) =>
  source.reviewStatus === "approved"

export const isEvidencePublic = (
  evidence: ReviewEvidence,
  lookup: {
    spotsById: Map<string, Spot>
    sourcesById: Map<string, Source>
  }
) => {
  if (evidence.reviewStatus !== "approved") return false
  const source = lookup.sourcesById.get(evidence.sourceId)
  const spot = lookup.spotsById.get(evidence.spotId)
  return !!source && isSourceUsable(source) && !!spot && isSpotPublic(spot)
}

/** Being stored locally does not mean the rights were cleared. */
export const isImagePublic = (image: Image) =>
  image.reviewStatus === "approved" &&
  image.rightsStatus === "cleared" &&
  image.license !== null &&
  image.creditText !== null &&
  image.file.storage === "local"

export const isArticlePublic = (article: Article) =>
  article.publicationStatus === "published" &&
  article.commercialDisclosure !== null

export const isRoutePublic = (route: Route, spotsById: Map<string, Spot>) =>
  route.publicationStatus === "published" &&
  route.stops.every((stop) => {
    const spot = spotsById.get(stop.spotId)
    return !!spot && isSpotPublic(spot)
  })
