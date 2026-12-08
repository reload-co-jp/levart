import type { SpotView } from "./data/spot-view"
import { paths } from "./routing"
import { absoluteUrl } from "./site"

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
