import Link from "next/link"
import { StoredImage } from "@/components/elements/stored-image"
import { FC } from "react"
import * as page from "@/components/elements/page.css"
import { PreviewPending } from "@/components/elements/preview-action"
import type { listSpotSummaries } from "@/lib/data/spot-view"
import { paths } from "@/lib/routing"
import * as s from "./spot-index.css"

type Item = ReturnType<typeof listSpotSummaries>[number]

/** A reading list of spots, not a card grid. */
export const SpotIndex: FC<{ items: Item[]; headingLevel?: "h2" | "h3" }> = ({
  items,
  headingLevel: H = "h2",
}) => {
  if (items.length === 0) {
    return (
      <p className={page.note}>
        現在、公開中のスポットはありません。出典と内容を確認したものから順次掲載します。
      </p>
    )
  }
  return (
    <ol className={s.list}>
      {items.map(({ spot, areaPath, coverImage, previewOnly }) => (
        <li key={spot.id} className={s.item}>
          <div className={s.text}>
            <p className={s.area}>{areaPath.map((a) => a.name).join(" / ")}</p>
            <H className={s.name}>
              {previewOnly && (
                <PreviewPending
                  label="未公開"
                  action="publishSpot"
                  id={spot.id}
                >
                  公開する
                </PreviewPending>
              )}
              <Link href={paths.spot(spot.slug)} className={s.link}>
                {spot.name}
              </Link>
            </H>
            <p className={s.summary}>{spot.summary}</p>
          </div>
          {coverImage && (
            <StoredImage
              image={coverImage}
              className={s.thumb}
              loading="lazy"
            />
          )}
        </li>
      ))}
    </ol>
  )
}
