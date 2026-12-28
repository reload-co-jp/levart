import Link from "next/link"
import { StoredImage } from "@/components/elements/stored-image"
import { FC } from "react"
import { PreviewPending } from "@/components/elements/preview-action"
import type { PreviewAction } from "@/app/api/preview/route.dev"
import type {
  Area,
  Article,
  Genre,
  Image,
  Route,
  Spot,
} from "@/lib/data/schema"
import { formatDate } from "@/lib/format"
import { paths } from "@/lib/routing"
import * as s from "./lists.css"

/** Preview mode only: marks an unpublished item and offers to publish it. */
const Unpublished: FC<{
  ids?: ReadonlySet<string>
  id: string
  action: PreviewAction
}> = ({ ids, id, action }) =>
  ids?.has(id) ? (
    <PreviewPending label="未公開" action={action} id={id}>
      公開する
    </PreviewPending>
  ) : null

/** Preview mode only: records that are not public yet. */
type PreviewProps = { previewOnlyIds?: ReadonlySet<string> }

const Thumb: FC<{ image: Image | null }> = ({ image }) =>
  image ? (
    <StoredImage
      image={image}
      className={s.thumb}
      loading="lazy"
      sizes="(min-width: 48em) 192px, 92vw"
    />
  ) : null

export const ArticleList: FC<
  {
    articles: Article[]
    images?: Image[]
    headingLevel?: "h2" | "h3"
  } & PreviewProps
> = ({ articles, images = [], headingLevel: H = "h3", previewOnlyIds }) => (
  <ol className={s.list}>
    {articles.map((a) => {
      const image = images.find((i) => i.id === a.coverImageId) ?? null
      return (
        <li key={a.id} className={`${s.row} ${image ? s.rowWithImage : ""}`}>
          {a.publishedAt && (
            <p className={s.kicker}>{formatDate(a.publishedAt)}</p>
          )}
          <H className={s.title}>
            <Unpublished
              ids={previewOnlyIds}
              id={a.id}
              action="publishArticle"
            />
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

export const RouteList: FC<
  { routes: Route[]; headingLevel?: "h2" | "h3" } & PreviewProps
> = ({ routes, headingLevel: H = "h3", previewOnlyIds }) => (
  <ol className={s.list}>
    {routes.map((r) => (
      <li key={r.id} className={s.row}>
        <p className={s.kicker}>{r.stops.length}か所をめぐるルート</p>
        <H className={s.title}>
          <Unpublished ids={previewOnlyIds} id={r.id} action="publishRoute" />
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
export const SpotLinkList: FC<
  {
    spots: { spot: Spot; note?: string }[]
    headingLevel?: "h2" | "h3"
  } & PreviewProps
> = ({ spots, headingLevel: H = "h3", previewOnlyIds }) => (
  <ol className={s.list}>
    {spots.map(({ spot, note }) => (
      <li key={spot.id} className={s.row}>
        {note && <p className={s.kicker}>{note}</p>}
        <H className={s.title}>
          <Unpublished ids={previewOnlyIds} id={spot.id} action="publishSpot" />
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

export const GenreLinks: FC<{ genres: Genre[]; label: string }> = ({
  genres,
  label,
}) => (
  <ul className={s.inline} aria-label={label}>
    {genres.map((g) => (
      <li key={g.id}>
        <Link href={paths.genre(g.slug)}>{g.name}</Link>
      </li>
    ))}
  </ul>
)
