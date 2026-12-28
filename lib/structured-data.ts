import type { SpotView } from "./data/spot-view"
import type { ArticleView } from "./data/views"
import { paths } from "./routing"
import { OPERATOR, SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from "./site"

const organization = (siteUrl?: string) => ({
  "@type": "Organization",
  name: SITE_NAME,
  url: absoluteUrl(paths.home(), siteUrl),
  logo: absoluteUrl("/apple-icon.png", siteUrl),
  parentOrganization: {
    "@type": "Organization",
    name: OPERATOR.name,
    url: OPERATOR.url,
  },
})

/**
 * schema.org data for a spot. Deliberately has no rating or review
 * aggregates: levart does not score places from small samples.
 */
export const spotJsonLd = (view: SpotView, siteUrl?: string) => {
  const { spot, coverImage, areaPath } = view
  const prefecture = areaPath.find((a) => a.areaType === "prefecture")
  const municipality = areaPath.find((a) => a.areaType === "municipality")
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
        ...(municipality && { addressLocality: municipality.name }),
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
    author: article.author
      ? { "@type": "Person", name: article.author }
      : organization(siteUrl),
    ...(coverImage && { image: absoluteUrl(coverImage.file.path, siteUrl) }),
    publisher: organization(siteUrl),
    about: view.spotRefs
      .filter((r) => r.role === "main")
      .map((r) => ({
        "@type": "TouristAttraction",
        name: r.spot.name,
        url: absoluteUrl(paths.spot(r.spot.slug), siteUrl),
      })),
  }
}

export type Crumb = { name: string; path: string }

/** schema.org BreadcrumbList; the home page is always the first item. */
export const breadcrumbJsonLd = (crumbs: Crumb[], siteUrl?: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: SITE_NAME, path: paths.home() }, ...crumbs].map(
    (c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path, siteUrl),
    })
  ),
})

/** schema.org WebSite for the home page (site name shown in search results). */
export const websiteJsonLd = (siteUrl?: string) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: absoluteUrl(paths.home(), siteUrl),
  inLanguage: "ja",
  publisher: organization(siteUrl),
})
