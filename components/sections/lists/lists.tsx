import Link from "next/link"
import { StoredImage } from "@/components/elements/stored-image"
import { FC } from "react"
import type { Area, Article, Image, Route, Spot } from "@/lib/data/schema"
import { formatDate } from "@/lib/format"
import { paths } from "@/lib/routing"
import * as s from "./lists.css"

const Thumb: FC<{ image: Image | null }> = ({ image }) =>
  image ? (
    <StoredImage image={image} className={s.thumb} loading="lazy" />
  ) : null

export const ArticleList: FC<{
  articles: Article[]
  images?: Image[]
  headingLevel?: "h2" | "h3"
}> = ({ articles, images = [], headingLevel: H = "h3" }) => (
  <ol className={s.list}>
    {articles.map((a) => {
      const image = images.find((i) => i.id === a.coverImageId) ?? null
      return (
        <li key={a.id} className={`${s.row} ${image ? s.rowWithImage : ""}`}>
          {a.publishedAt && (
            <p className={s.kicker}>{formatDate(a.publishedAt)}</p>
          )}
          <H className={s.title}>
            <Link href={paths.article(a.slug)} className={s.link}>
              {a.title}
            </Link>
          </H>
          <p className={s.text}>{a.description}</p>
          <Thumb image={image} />
        </li>
      )
    })}
  </ol>
)

export const RouteList: FC<{ routes: Route[]; headingLevel?: "h2" | "h3" }> = ({
  routes,
  headingLevel: H = "h3",
}) => (
  <ol className={s.list}>
    {routes.map((r) => (
      <li key={r.id} className={s.row}>
        <p className={s.kicker}>{r.stops.length}か所をめぐるルート</p>
        <H className={s.title}>
          <Link href={paths.route(r.slug)} className={s.link}>
            {r.title}
          </Link>
        </H>
        {r.description && <p className={s.text}>{r.description}</p>}
      </li>
    ))}
  </ol>
)

/** Compact spot rows for related-content blocks. */
export const SpotLinkList: FC<{
  spots: { spot: Spot; note?: string }[]
  headingLevel?: "h2" | "h3"
}> = ({ spots, headingLevel: H = "h3" }) => (
  <ol className={s.list}>
    {spots.map(({ spot, note }) => (
      <li key={spot.id} className={s.row}>
        {note && <p className={s.kicker}>{note}</p>}
        <H className={s.title}>
          <Link href={paths.spot(spot.slug)} className={s.link}>
            {spot.name}
          </Link>
        </H>
        <p className={s.text}>{spot.summary}</p>
      </li>
    ))}
  </ol>
)

export const AreaLinks: FC<{ areas: Area[]; label: string }> = ({
  areas,
  label,
}) => (
  <ul className={s.inline} aria-label={label}>
    {areas.map((a) => (
      <li key={a.id}>
        <Link href={paths.area(a.slug)}>{a.name}</Link>
      </li>
    ))}
  </ul>
)
