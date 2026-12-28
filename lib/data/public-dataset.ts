import { type AreaTree, buildAreaTree } from "./area-tree"
import { type Dataset, indexById } from "./dataset"
import { toPreviewDataset } from "./preview"
import { type FactStatus, getFactStatus } from "./spot-fact"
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
  SpotFact,
  Theme,
} from "./schema"
import {
  isArticlePublic,
  isEvidencePublic,
  isImagePublic,
  isRoutePublic,
  isSourceUsable,
  isSpotPublic,
} from "./visibility"

export type PublicSpotFact = SpotFact & { status: FactStatus }

/**
 * Only what may be shown on the site. References to anything not public
 * (spots, sources, images, inactive masters) are removed here, so pages can
 * render what they get without re-checking statuses.
 */
export type PublicDataset = {
  areas: Area[]
  areaTree: AreaTree
  genres: Genre[]
  themes: Theme[]
  aspectTags: AspectTag[]
  spots: Spot[]
  /** Approved facts with their display status. Never show `unverified`. */
  spotFacts: PublicSpotFact[]
  sources: Source[]
  reviewEvidence: ReviewEvidence[]
  images: Image[]
  routes: Route[]
  articles: Article[]
  /**
   * Set only in preview mode (`pnpm dev`): IDs of records that are shown
   * only because of preview and would not be public in production.
   */
  preview: { previewOnlyIds: ReadonlySet<string> } | null
}

export type PublicDatasetOptions = {
  /** Also show unpublished and unreviewed records. Development only. */
  preview?: boolean
}

const bySortOrder = <T extends { sortOrder: number }>(a: T, b: T) =>
  a.sortOrder - b.sortOrder

export const createPublicDataset = (
  ds: Dataset,
  now: Date,
  { preview = false }: PublicDatasetOptions = {}
): PublicDataset => {
  if (!preview) return buildPublicDataset(ds, now, false)
  const production = buildPublicDataset(ds, now, false)
  const previewed = buildPublicDataset(toPreviewDataset(ds), now, true)
  const publicIds = new Set(collectIds(production))
  return {
    ...previewed,
    preview: {
      previewOnlyIds: new Set(
        collectIds(previewed).filter((id) => !publicIds.has(id))
      ),
    },
  }
}

const collectIds = (pub: PublicDataset) =>
  [
    pub.spots,
    pub.spotFacts,
    pub.sources,
    pub.reviewEvidence,
    pub.images,
    pub.routes,
    pub.articles,
  ].flatMap((items: { id: string }[]) => items.map((item) => item.id))

const buildPublicDataset = (
  ds: Dataset,
  now: Date,
  preview: boolean
): PublicDataset => {
  const spotsById = indexById(ds.spots)
  const sourcesById = indexById(ds.sources)

  const genres = ds.genres.filter((g) => g.isActive).sort(bySortOrder)
  const themes = ds.themes.filter((t) => t.isActive).sort(bySortOrder)
  const aspectTags = ds.aspectTags.filter((t) => t.isActive).sort(bySortOrder)
  const images = ds.images.filter(isImagePublic)
  const sources = ds.sources.filter(isSourceUsable)

  const genreIds = new Set(genres.map((g) => g.id))
  const themeIds = new Set(themes.map((t) => t.id))
  const tagIds = new Set(aspectTags.map((t) => t.id))
  const imageIds = new Set(images.map((i) => i.id))
  const sourceIds = new Set(sources.map((s) => s.id))

  const keepImage = (id: string | null) =>
    id !== null && imageIds.has(id) ? id : null

  const spots = ds.spots.filter(isSpotPublic).map((spot) => ({
    ...spot,
    genreIds: spot.genreIds.filter((id) => genreIds.has(id)),
    themeIds: spot.themeIds.filter((id) => themeIds.has(id)),
    coverImageId: keepImage(spot.coverImageId),
    background: spot.background && {
      ...spot.background,
      sourceIds: spot.background.sourceIds.filter((id) => sourceIds.has(id)),
    },
  }))
  const spotIds = new Set(spots.map((s) => s.id))

  const spotFacts = ds.spotFacts
    .filter((f) => f.reviewStatus === "approved" && spotIds.has(f.spotId))
    .map((f) => ({ ...f, status: getFactStatus(f, now) }))

  const reviewEvidence = ds.reviewEvidence
    .filter((ev) => isEvidencePublic(ev, { spotsById, sourcesById }))
    .map((ev) => ({
      ...ev,
      aspectTagIds: ev.aspectTagIds.filter((id) => tagIds.has(id)),
    }))

  const routes = ds.routes
    .filter((r) => isRoutePublic(r, spotsById))
    .map((r) => ({
      ...r,
      themeIds: r.themeIds.filter((id) => themeIds.has(id)),
    }))

  // In preview, articles whose commercial relationship is not yet recorded
  // are shown too; they still cannot be published.
  const articleVisible = preview
    ? (a: Article) => a.publicationStatus === "published"
    : isArticlePublic
  const articles = ds.articles.filter(articleVisible).map((a) => ({
    ...a,
    spotRefs: a.spotRefs.filter((ref) => spotIds.has(ref.spotId)),
    themeIds: a.themeIds.filter((id) => themeIds.has(id)),
    sourceIds: a.sourceIds.filter((id) => sourceIds.has(id)),
    coverImageId: keepImage(a.coverImageId),
  }))
  const articleIds = new Set(articles.map((a) => a.id))

  const publicImages = images.map((image) => ({
    ...image,
    spotIds: image.spotIds.filter((id) => spotIds.has(id)),
    articleIds: image.articleIds.filter((id) => articleIds.has(id)),
  }))

  const areas = [...ds.areas].sort(bySortOrder)

  return {
    areas,
    areaTree: buildAreaTree(areas),
    genres,
    themes,
    aspectTags,
    spots,
    spotFacts,
    sources,
    reviewEvidence,
    images: publicImages,
    routes,
    articles,
    preview: null,
  }
}

/** Whether a record is shown only because of preview mode. */
export const isPreviewOnly = (pub: PublicDataset, id: string) =>
  pub.preview?.previewOnlyIds.has(id) ?? false

// --- Queries used by pages ------------------------------------------------

/** Public spots in an area, including all of its descendant areas. */
export const spotsInArea = (pub: PublicDataset, areaId: string) => {
  const ids = pub.areaTree.descendantIdsOf(areaId)
  return pub.spots.filter((spot) => ids.has(spot.areaId))
}

export const articlesInArea = (pub: PublicDataset, areaId: string) => {
  const ids = pub.areaTree.descendantIdsOf(areaId)
  return pub.articles.filter((a) => a.areaIds.some((id) => ids.has(id)))
}

/** Areas that get a page: only those with public spots or articles. */
export const areasWithContent = (pub: PublicDataset) =>
  pub.areas.filter(
    (area) =>
      spotsInArea(pub, area.id).length > 0 ||
      articlesInArea(pub, area.id).length > 0
  )

export const spotsWithTheme = (pub: PublicDataset, themeId: string) =>
  pub.spots.filter((s) => s.themeIds.includes(themeId))

export const articlesWithTheme = (pub: PublicDataset, themeId: string) =>
  pub.articles.filter((a) => a.themeIds.includes(themeId))

export const themesWithContent = (pub: PublicDataset) =>
  pub.themes.filter(
    (t) =>
      spotsWithTheme(pub, t.id).length > 0 ||
      articlesWithTheme(pub, t.id).length > 0
  )

export const genresWithContent = (pub: PublicDataset) =>
  pub.genres.filter((g) => pub.spots.some((s) => s.genreIds.includes(g.id)))

export const spotsWithGenre = (pub: PublicDataset, genreId: string) =>
  pub.spots.filter((s) => s.genreIds.includes(genreId))

/**
 * Area pages offered to search engines. The country page repeats the spot
 * list, and an area with a single entry repeats that entry's own page.
 */
export const isAreaIndexable = (pub: PublicDataset, area: Area) =>
  area.areaType !== "country" &&
  spotsInArea(pub, area.id).length + articlesInArea(pub, area.id).length > 1

export const evidenceForSpot = (pub: PublicDataset, spotId: string) =>
  pub.reviewEvidence.filter((ev) => ev.spotId === spotId)

export const factsForSpot = (pub: PublicDataset, spotId: string) =>
  pub.spotFacts.filter((f) => f.spotId === spotId)
