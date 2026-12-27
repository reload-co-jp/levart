import type { Metadata } from "next"
import { type PublicDataset, factsForSpot } from "./data/public-dataset"
import type { Area, Genre, Image, Spot } from "./data/schema"
import { isFactShownAsCurrent } from "./data/spot-fact"
import { factHeadline } from "./format"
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
  index = true,
}: {
  title: string
  description: string
  /** Site path, e.g. `/spots/foo/`. Used for canonical and og:url. */
  path: string
  image?: OgImage | null
  /** Set for article-like pages (`og:type=article`). */
  article?: { publishedTime?: string | null; modifiedTime?: string | null }
  /** False keeps an empty listing page out of search results. */
  index?: boolean
}): Metadata => ({
  title,
  description,
  ...(!index && { robots: { index: false, follow: true } }),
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
  twitter: { card: image ? "summary_large_image" : "summary" },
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

/** Name and place, then the practical information the page has. */
export const spotTitle = (pub: PublicDataset, spot: Spot) => {
  const headline = factHeadline(
    factsForSpot(pub, spot.id).filter((f) => isFactShownAsCurrent(f.status))
  )
  const name = withPrefecture(pub, spot.name, spot.areaId)
  return headline ? `${name}の${headline}` : name
}

const DESCRIPTION_LENGTH = 120

/**
 * Search result text for a spot: the summary, where it is, and as many whole
 * sentences of the overview as fit.
 */
export const spotDescription = (pub: PublicDataset, spot: Spot) => {
  const place = [
    ...pub.areaTree.ancestorsOf(spot.areaId),
    pub.areaTree.byId.get(spot.areaId),
  ]
    .filter((a) => a && a.areaType !== "country")
    .map((a) => a!.name)
    .join("")
  let text = `${spot.summary.replace(/。?$/, "。")}${place && `所在地は${place}。`}`
  const sentences = (spot.overview ?? "").replace(/\s*\n\s*/g, "").match(
    // A 。 inside brackets does not end the sentence.
    /(?:（[^）]*）|「[^」]*」|[^。])+。?/g
  )
  for (const sentence of sentences ?? []) {
    if (text.length + sentence.length > DESCRIPTION_LENGTH) break
    text += sentence
  }
  return text
}

/** Title and description of an area page, built from what it lists. */
export const areaMetadataText = (
  pub: PublicDataset,
  area: Area,
  spots: Pick<Spot, "name">[]
) => {
  const name = withPrefecture(pub, area.name, area.id)
  if (spots.length === 0) {
    return {
      title: name,
      description:
        area.description ?? `${name}で levart が紹介している記事・ルート。`,
    }
  }
  const examples = spots
    .slice(0, 4)
    .map((s) => s.name)
    .join("、")
  return {
    title: `${name}の観光スポット`,
    description:
      area.description ??
      `${name}の観光スポット${spots.length}件を紹介。${examples}${spots.length > 4 ? "など" : ""}の概要をまとめています。`,
  }
}

/** Prefectures the spots lie in, without repeats, in the spots' order. */
const prefectureNames = (
  pub: PublicDataset,
  spots: Pick<Spot, "areaId">[]
): string[] => [
  ...new Set(
    spots.flatMap((s) =>
      [
        ...pub.areaTree.ancestorsOf(s.areaId),
        pub.areaTree.byId.get(s.areaId),
      ].flatMap((a) => (a?.areaType === "prefecture" ? [a.name] : []))
    )
  ),
]

/** Title and description of a genre page, built from what it lists. */
export const genreMetadataText = (
  pub: PublicDataset,
  genre: Genre,
  spots: Pick<Spot, "name" | "areaId">[]
) => {
  const prefectures = prefectureNames(pub, spots)
  const etc = (names: string[], limit: number) =>
    `${names.slice(0, limit).join("・")}${names.length > limit ? "など" : ""}`
  return {
    title: `${genre.name}の国内旅行スポット（${etc(prefectures, 3)}）`,
    description:
      genre.description ??
      `「${genre.name}」のスポット${spots.length}件を都道府県別に紹介。${etc(
        spots.map((s) => s.name),
        4
      )}の概要と、確認できた訪問情報をまとめています。`,
  }
}
