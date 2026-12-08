import Link from "next/link"
import { FC } from "react"
import * as page from "@/components/elements/page.css"
import type { listSpotSummaries } from "@/lib/data/spot-view"
import { paths } from "@/lib/routing"
import * as s from "./spot-index.css"

type Item = ReturnType<typeof listSpotSummaries>[number]

/** A reading list of spots, not a card grid. */
export const SpotIndex: FC<{ items: Item[] }> = ({ items }) => {
  if (items.length === 0) {
    return (
      <p className={page.note}>
        現在、公開中のスポットはありません。出典と内容を確認したものから順次掲載します。
      </p>
    )
  }
  return (
    <ol className={s.list}>
      {items.map(({ spot, areaPath, coverImage }) => (
        <li key={spot.id} className={s.item}>
          <div className={s.text}>
            <p className={s.area}>{areaPath.map((a) => a.name).join(" / ")}</p>
            <h2 className={s.name}>
              <Link href={paths.spot(spot.slug)} className={s.link}>
                {spot.name}
              </Link>
            </h2>
            <p className={s.summary}>{spot.summary}</p>
          </div>
          {coverImage && (
            <img
              src={coverImage.file.path}
              alt={coverImage.alt}
              className={s.thumb}
              loading="lazy"
            />
          )}
        </li>
      ))}
    </ol>
  )
}
