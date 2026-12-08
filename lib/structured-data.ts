import type { SpotView } from "./data/spot-view"
import type { ArticleView } from "./data/views"
import { paths } from "./routing"
import { SITE_NAME, absoluteUrl } from "./site"

/**
 * schema.org data for a spot. Deliberately has no rating or review
 * aggregates: levart does not score places from small samples.
 */
export const spotJsonLd = (view: SpotView, siteUrl?: string) => {
  const { spot, coverImage, areaPath } = view
  const prefecture = areaPath.find((a) => a.areaType === "prefecture")
  return {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: spot.name,
    ...(spot.alternateNames.length > 0 && {
      alternateName: spot.alternateNames,
    }),
    description: spot.summary,
    url: absoluteUrl(paths.spot(spot.slug), siteUrl),
    ...(coverImage && { image: absoluteUrl(coverImage.file.path, siteUrl) }),
    ...(spot.officialUrl && { sameAs: spot.officialUrl }),
    ...(spot.location && {
      geo: {
        "@type": "GeoCoordinates",
        latitude: spot.location.latitude,
        longitude: spot.location.longitude,
      },
    }),
    ...((spot.address || prefecture) && {
      address: {
        "@type": "PostalAddress",
        addressCountry: "JP",
        ...(spot.address && { streetAddress: spot.address }),
        ...(prefecture && { addressRegion: prefecture.name }),
      },
    }),
  }
}

export const articleJsonLd = (view: ArticleView, siteUrl?: string) => {
  const { article, coverImage } = view
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    url: absoluteUrl(paths.article(article.slug), siteUrl),
    inLanguage: "ja",
    ...(article.publishedAt && { datePublished: article.publishedAt }),
    ...((article.updatedAt ?? article.publishedAt) && {
      dateModified: article.updatedAt ?? article.publishedAt,
    }),
    ...(article.author && {
      author: { "@type": "Person", name: article.author },
    }),
    ...(coverImage && { image: absoluteUrl(coverImage.file.path, siteUrl) }),
    publisher: { "@type": "Organization", name: SITE_NAME },
    about: view.spotRefs
      .filter((r) => r.role === "main")
      .map((r) => ({
        "@type": "TouristAttraction",
        name: r.spot.name,
        url: absoluteUrl(paths.spot(r.spot.slug), siteUrl),
      })),
  }
}
