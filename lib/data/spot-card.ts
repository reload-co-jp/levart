import type { Image } from "./schema"
import type { SpotSummary } from "./spot-view"

/**
 * What a spot card shows. Kept small because the spot list hands every card
 * to the browser for filtering.
 */
export type SpotCard = {
  id: string
  slug: string
  name: string
  summary: string
  /** Prefecture and municipality, e.g. `長野県 塩尻市`. */
  place: string
  prefecture: { name: string; slug: string } | null
  image: Pick<Image, "file" | "alt" | "width" | "height"> | null
  genreIds: string[]
  aspectTagIds: string[]
  /** Preview mode only: the spot is not public yet. */
  previewOnly: boolean
}

export const toSpotCard = ({
  spot,
  areaPath,
  coverImage,
  previewOnly,
  aspectTagIds,
}: SpotSummary): SpotCard => {
  const prefecture = areaPath.find((a) => a.areaType === "prefecture")
  return {
    id: spot.id,
    slug: spot.slug,
    name: spot.name,
    summary: spot.summary,
    place: areaPath
      .filter((a) => a.areaType !== "country")
      .map((a) => a.name)
      .join(" "),
    prefecture: prefecture
      ? { name: prefecture.name, slug: prefecture.slug }
      : null,
    image: coverImage && {
      file: coverImage.file,
      alt: coverImage.alt,
      width: coverImage.width,
      height: coverImage.height,
    },
    genreIds: spot.genreIds,
    aspectTagIds,
    previewOnly,
  }
}

export type SpotCardGroup = {
  prefecture: SpotCard["prefecture"]
  cards: SpotCard[]
}

/** Groups cards by prefecture, keeping the order they came in. */
export const groupByPrefecture = (cards: SpotCard[]): SpotCardGroup[] => {
  const groups = new Map<string, SpotCardGroup>()
  for (const card of cards) {
    const key = card.prefecture?.slug ?? ""
    const group = groups.get(key) ?? { prefecture: card.prefecture, cards: [] }
    group.cards.push(card)
    groups.set(key, group)
  }
  return [...groups.values()]
}
