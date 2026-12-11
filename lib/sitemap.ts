import type { MetadataRoute } from "next"
import type { PublicDataset } from "./data/public-dataset"
import { areasWithContent, themesWithContent } from "./data/public-dataset"
import { paths } from "./routing"
import { absoluteUrl } from "./site"

/** Public pages only. Placeholder pages for empty collections are excluded. */
export const buildSitemap = (
  pub: PublicDataset,
  siteUrl?: string
): MetadataRoute.Sitemap => {
  const url = (p: string) => absoluteUrl(p, siteUrl)
  return [
    { url: url(paths.home()) },
    { url: url(paths.spots()) },
    { url: url(paths.areas()) },
    { url: url(paths.themes()) },
    { url: url(paths.articles()) },
    { url: url(paths.routes()) },
    { url: url(paths.reviews()) },
    { url: url(paths.stats()) },
    ...pub.spots.map((s) => ({
      url: url(paths.spot(s.slug)),
      lastModified: s.updatedAt,
    })),
    ...areasWithContent(pub).map((a) => ({ url: url(paths.area(a.slug)) })),
    ...themesWithContent(pub).map((t) => ({ url: url(paths.theme(t.slug)) })),
    ...pub.articles.map((a) => ({
      url: url(paths.article(a.slug)),
      ...((a.updatedAt ?? a.publishedAt) && {
        lastModified: (a.updatedAt ?? a.publishedAt)!,
      }),
    })),
    ...pub.routes.map((r) => ({ url: url(paths.route(r.slug)) })),
  ]
}
