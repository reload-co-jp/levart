/**
 * Preview mode: while running `pnpm dev`, records that are not yet published
 * or approved are shown too, so editors can check pages before publishing.
 *
 * Production builds (`next build`, NODE_ENV=production) never enable it, and
 * the publishing rules in visibility.ts are unchanged.
 */
import type { Dataset } from "./dataset"
import type { PublicationStatus, ReviewStatus } from "./schema"

export const isPreviewMode = () => process.env.NODE_ENV === "development"

/** Treated as published in preview. `archived` stays hidden. */
const publish = <T extends { publicationStatus: PublicationStatus }>(
  item: T
): T =>
  item.publicationStatus === "draft" || item.publicationStatus === "inReview"
    ? { ...item, publicationStatus: "published" }
    : item

/** Treated as approved in preview. `rejected` stays hidden. */
const approve = <T extends { reviewStatus: ReviewStatus }>(item: T): T =>
  item.reviewStatus === "unreviewed"
    ? { ...item, reviewStatus: "approved" }
    : item

/**
 * The dataset as it would look if every pending record were accepted.
 * Images are not changed: their rights must be cleared before they are
 * shown anywhere. Check dates are not filled in, so unchecked facts stay
 * `unverified`.
 */
export const toPreviewDataset = (ds: Dataset): Dataset => ({
  ...ds,
  spots: ds.spots.map(publish),
  routes: ds.routes.map(publish),
  articles: ds.articles.map(publish),
  sources: ds.sources.map(approve),
  reviewEvidence: ds.reviewEvidence.map(approve),
  spotFacts: ds.spotFacts.map(approve),
})
