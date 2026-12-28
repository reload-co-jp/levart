import Link from "next/link"
import { StoredImage } from "@/components/elements/stored-image"
import { FC } from "react"
import * as page from "@/components/elements/page.css"
import { PreviewPending } from "@/components/elements/preview-action"
import type { SpotCard } from "@/lib/data/spot-card"
import { paths } from "@/lib/routing"
import * as s from "./spot-index.css"

/** Cards of spots. The order never stands for a ranking. */
export const SpotIndex: FC<{
  items: SpotCard[]
  headingLevel?: "h2" | "h3" | "h4"
}> = ({ items, headingLevel: H = "h2" }) => {
  if (items.length === 0) {
    return (
      <p className={page.note}>
        現在、公開中のスポットはありません。出典と内容を確認したものから順次掲載します。
      </p>
    )
  }
  return (
    <ul className={s.list}>
      {items.map((item) => (
        <li key={item.id} className={s.item}>
          {item.image ? (
            <StoredImage
              image={item.image}
              className={s.thumb}
              loading="lazy"
              sizes="(min-width: 64em) 320px, (min-width: 36em) 45vw, 92vw"
            />
          ) : (
            <span className={s.noImage} aria-hidden="true" />
          )}
          <div className={s.text}>
            <p className={s.area}>{item.place}</p>
            <H className={s.name}>
              {item.previewOnly && (
                <PreviewPending
                  label="未公開"
                  action="publishSpot"
                  id={item.id}
                >
                  公開する
                </PreviewPending>
              )}
              <Link href={paths.spot(item.slug)} className={s.link}>
                {item.name}
              </Link>
            </H>
            <p className={s.summary}>{item.summary}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
