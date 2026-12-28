/**
 * View models for listing pages. All functions read the public dataset only.
 */
import {
  type PublicDataset,
  articlesInArea,
  articlesWithTheme,
  areasWithContent,
  genresWithContent,
  spotsInArea,
  spotsWithGenre,
  spotsWithTheme,
  themesWithContent,
} from "./public-dataset"
import type { Area, Article, Image, Route, Spot } from "./schema"

const byPublishedDesc = (a: Article, b: Article) =>
  (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "")

export const imageById = (
  pub: PublicDataset,
  id: string | null
): Image | null =>
  id === null ? null : (pub.images.find((i) => i.id === id) ?? null)

export const areaPathOf = (pub: PublicDataset, areaId: string): Area[] =>
  [...pub.areaTree.ancestorsOf(areaId), pub.areaTree.byId.get(areaId)].filter(
    (a): a is Area => !!a
  )

/** Area IDs that have a page (public spots or articles inside). */
export const areaPageIds = (pub: PublicDataset) =>
  new Set(areasWithContent(pub).map((a) => a.id))

export const themePageIds = (pub: PublicDataset) =>
  new Set(themesWithContent(pub).map((t) => t.id))

export const routesInArea = (pub: PublicDataset, areaId: string) => {
  const ids = pub.areaTree.descendantIdsOf(areaId)
  const spotAreas = new Map(pub.spots.map((s) => [s.id, s.areaId]))
  return pub.routes.filter(
    (r) =>
      r.areaIds.some((id) => ids.has(id)) ||
      r.stops.some((stop) => ids.has(spotAreas.get(stop.spotId) ?? ""))
  )
}

export const routesWithTheme = (pub: PublicDataset, themeId: string) =>
  pub.routes.filter((r) => r.themeIds.includes(themeId))

// --- Area -----------------------------------------------------------------

export type AreaView = {
  area: Area
  /** Ancestors that have their own page, root first. */
  linkedAncestors: Area[]
  ancestors: Area[]
  /** Direct children with content. Deeper ones are reached through them. */
  childAreas: { area: Area; spotCount: number }[]
  spots: Spot[]
  articles: Article[]
  routes: Route[]
}

export const buildAreaView = (
  pub: PublicDataset,
  slug: string
): AreaView | null => {
  const area = pub.areas.find((a) => a.slug === slug)
  const pageIds = areaPageIds(pub)
  if (!area || !pageIds.has(area.id)) return null
  const ancestors = pub.areaTree.ancestorsOf(area.id)
  return {
    area,
    ancestors,
    linkedAncestors: ancestors.filter((a) => pageIds.has(a.id)),
    childAreas: pub.areaTree
      .childrenOf(area.id)
      .filter((c) => pageIds.has(c.id))
      .map((c) => ({ area: c, spotCount: spotsInArea(pub, c.id).length })),
    spots: spotsInArea(pub, area.id),
    articles: articlesInArea(pub, area.id).sort(byPublishedDesc),
    routes: routesInArea(pub, area.id),
  }
}

export type AreaNode = { area: Area; children: AreaNode[] }

/** Areas with pages as a tree of top-level entries (for the index page). */
export const buildAreaIndex = (pub: PublicDataset): AreaNode[] => {
  const pageIds = areaPageIds(pub)
  const children = (id: string): AreaNode[] =>
    pub.areaTree
      .childrenOf(id)
      .filter((c) => pageIds.has(c.id))
      .map((c) => ({ area: c, children: children(c.id) }))
  return pub.areas
    .filter((a) => pageIds.has(a.id))
    .filter((a) => a.parentId === null || !pageIds.has(a.parentId))
    .map((a) => ({ area: a, children: children(a.id) }))
}

/** Prefectures (or other top entries) with pages, below the country. */
export const topLevelAreas = (pub: PublicDataset): Area[] =>
  buildAreaIndex(pub).flatMap((root) =>
    root.area.areaType === "country"
      ? root.children.map((c) => c.area)
      : [root.area]
  )

// --- Theme ----------------------------------------------------------------

export const buildThemeView = (pub: PublicDataset, slug: string) => {
  const theme = pub.themes.find((t) => t.slug === slug)
  if (!theme || !themePageIds(pub).has(theme.id)) return null
  return {
    theme,
    spots: spotsWithTheme(pub, theme.id),
    articles: articlesWithTheme(pub, theme.id).sort(byPublishedDesc),
    routes: routesWithTheme(pub, theme.id),
  }
}
export type ThemeView = NonNullable<ReturnType<typeof buildThemeView>>

// --- Genre ----------------------------------------------------------------

export const buildGenreView = (pub: PublicDataset, slug: string) => {
  const genre = genresWithContent(pub).find((g) => g.slug === slug)
  return genre ? { genre, spots: spotsWithGenre(pub, genre.id) } : null
}

// --- Article --------------------------------------------------------------

export const buildArticleView = (pub: PublicDataset, slug: string) => {
  const article = pub.articles.find((a) => a.slug === slug)
  if (!article) return null
  const spotsById = new Map(pub.spots.map((s) => [s.id, s]))
  const areaIds = areaPageIds(pub)
  const themeIds = themePageIds(pub)
  return {
    article,
    previewOnlyIds: pub.preview?.previewOnlyIds ?? new Set<string>(),
    coverImage: imageById(pub, article.coverImageId),
    spotRefs: article.spotRefs.map((ref) => ({
      ...ref,
      spot: spotsById.get(ref.spotId)!,
    })),
    sources: pub.sources.filter((s) => article.sourceIds.includes(s.id)),
    areas: pub.areas.filter(
      (a) => article.areaIds.includes(a.id) && areaIds.has(a.id)
    ),
    themes: pub.themes.filter(
      (t) => article.themeIds.includes(t.id) && themeIds.has(t.id)
    ),
  }
}
export type ArticleView = NonNullable<ReturnType<typeof buildArticleView>>

export const listArticles = (pub: PublicDataset) =>
  [...pub.articles].sort(byPublishedDesc)

/**
 * Articles grouped by prefecture, in the order of the area data. Articles
 * that cover several prefectures (or none) come last, with `prefecture: null`.
 */
export const groupArticlesByPrefecture = (
  pub: PublicDataset
): { prefecture: Area | null; articles: Article[] }[] => {
  const withPage = areaPageIds(pub)
  const groups = new Map<string | null, Article[]>()
  for (const article of listArticles(pub)) {
    const ids = new Set(
      article.areaIds.map(
        (id) =>
          areaPathOf(pub, id).find((a) => a.areaType === "prefecture")?.id ??
          null
      )
    )
    const [only = null] = ids.size === 1 ? ids : []
    const key = only !== null && withPage.has(only) ? only : null
    groups.set(key, [...(groups.get(key) ?? []), article])
  }
  return [...pub.areas, null].flatMap((prefecture) => {
    const articles = groups.get(prefecture?.id ?? null)
    return articles ? [{ prefecture, articles }] : []
  })
}

// --- Route ----------------------------------------------------------------

export const buildRouteView = (pub: PublicDataset, slug: string) => {
  const route = pub.routes.find((r) => r.slug === slug)
  if (!route) return null
  const spotsById = new Map(pub.spots.map((s) => [s.id, s]))
  const areaIds = areaPageIds(pub)
  const themeIds = themePageIds(pub)
  return {
    route,
    previewOnlyIds: pub.preview?.previewOnlyIds ?? new Set<string>(),
    stops: [...route.stops]
      .sort((a, b) => a.order - b.order)
      .map((stop) => ({ ...stop, spot: spotsById.get(stop.spotId)! })),
    areas: pub.areas.filter(
      (a) => route.areaIds.includes(a.id) && areaIds.has(a.id)
    ),
    themes: pub.themes.filter(
      (t) => route.themeIds.includes(t.id) && themeIds.has(t.id)
    ),
  }
}
export type RouteView = NonNullable<ReturnType<typeof buildRouteView>>

// --- Home -----------------------------------------------------------------

export const HOME_ARTICLE_LIMIT = 4
export const HOME_SPOT_LIMIT = 6

/**
 * Newest content first. Order is by date only; nothing is ranked by
 * popularity or review counts.
 */
export const buildHomeView = (pub: PublicDataset) => ({
  articles: listArticles(pub).slice(0, HOME_ARTICLE_LIMIT),
  spots: [...pub.spots]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, HOME_SPOT_LIMIT),
  themes: themesWithContent(pub),
  genres: genresWithContent(pub),
  areas: topLevelAreas(pub),
  routes: pub.routes,
})
