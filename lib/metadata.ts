import type { Metadata } from "next"
import type { PublicDataset } from "./data/public-dataset"
import type { Image, Spot } from "./data/schema"
import { SITE_NAME } from "./site"

type OgImage = Pick<Image, "file" | "alt">

/**
 * Metadata for one page. A page's `openGraph` replaces the layout's as a
 * whole, so every page sets its own URL, site name and locale here instead
 * of inheriting the home page's `og:url`.
 */
export const pageMetadata = ({
  title,
  description,
  path,
  image,
  article,
}: {
  title: string
  description: string
  /** Site path, e.g. `/spots/foo/`. Used for canonical and og:url. */
  path: string
  image?: OgImage | null
  /** Set for article-like pages (`og:type=article`). */
  article?: { publishedTime?: string | null; modifiedTime?: string | null }
}): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    siteName: SITE_NAME,
    locale: "ja_JP",
    title,
    description,
    url: path,
    ...(image && { images: [{ url: image.file.path, alt: image.alt }] }),
    ...(article
      ? {
          type: "article",
          ...(article.publishedTime && {
            publishedTime: article.publishedTime,
          }),
          ...(article.modifiedTime && { modifiedTime: article.modifiedTime }),
        }
      : { type: "website" }),
  },
})

/** The first public cover image among the given spots, in their order. */
export const firstSpotImage = (
  pub: PublicDataset,
  spots: Pick<Spot, "coverImageId">[]
): Image | null => {
  for (const spot of spots) {
    const image = pub.images.find((i) => i.id === spot.coverImageId)
    if (image) return image
  }
  return null
}

/**
 * `奈良井宿（長野県）`: the prefecture an area or spot lies in, added to its
 * name so that same-named places are told apart in search results.
 */
export const withPrefecture = (
  pub: PublicDataset,
  name: string,
  areaId: string
) => {
  const prefecture = [
    ...pub.areaTree.ancestorsOf(areaId),
    pub.areaTree.byId.get(areaId),
  ].find((a) => a?.areaType === "prefecture")
  return prefecture && !name.includes(prefecture.name)
    ? `${name}（${prefecture.name}）`
    : name
}

export const spotTitle = (pub: PublicDataset, spot: Spot) =>
  withPrefecture(pub, spot.name, spot.areaId)
