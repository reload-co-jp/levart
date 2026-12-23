import type { MetadataRoute } from "next"
import type { PublicDataset } from "./data/public-dataset"
import { areasWithContent, themesWithContent } from "./data/public-dataset"
import { paths } from "./routing"
import { absoluteUrl } from "./site"

/** Public pages only. Placeholders and empty listing pages are excluded. */
export const buildSitemap = (
  pub: PublicDataset,
  siteUrl?: string
): MetadataRoute.Sitemap => {
  const url = (p: string) => absoluteUrl(p, siteUrl)
  const themes = themesWithContent(pub)
  const imagePaths = new Map(pub.images.map((i) => [i.id, i.file.path]))
  const images = (id: string | null) => {
    const path = id === null ? undefined : imagePaths.get(id)
    return path ? { images: [url(path)] } : {}
  }
  return [
    { url: url(paths.home()) },
    { url: url(paths.spots()) },
    { url: url(paths.areas()) },
    ...(themes.length > 0 ? [{ url: url(paths.themes()) }] : []),
    { url: url(paths.articles()) },
    ...(pub.routes.length > 0 ? [{ url: url(paths.routes()) }] : []),
    { url: url(paths.reviews()) },
    { url: url(paths.stats()) },
    ...pub.spots.map((s) => ({
      url: url(paths.spot(s.slug)),
      lastModified: s.updatedAt,
      ...images(s.coverImageId),
    })),
    ...areasWithContent(pub).map((a) => ({ url: url(paths.area(a.slug)) })),
    ...themes.map((t) => ({ url: url(paths.theme(t.slug)) })),
    ...pub.articles.map((a) => ({
      url: url(paths.article(a.slug)),
      ...((a.updatedAt ?? a.publishedAt) && {
        lastModified: (a.updatedAt ?? a.publishedAt)!,
      }),
      ...images(a.coverImageId),
    })),
    ...pub.routes.map((r) => ({ url: url(paths.route(r.slug)) })),
  ]
}
