import Link from "next/link"
import { FC } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PreviewPending } from "@/components/elements/preview-action"
import { PageHeader } from "@/components/elements/page-header"
import { Section } from "@/components/elements/section"
import { AreaLinks } from "@/components/sections/lists/lists"
import * as list from "@/components/sections/lists/lists.css"
import { PositionSketch } from "@/components/sections/map/position-sketch"
import type { RouteView } from "@/lib/data/views"
import { paths } from "@/lib/routing"
import * as s from "./route.css"

export const RouteDetail: FC<{ view: RouteView }> = ({ view }) => {
  const { route, stops } = view
  return (
    <article className={page.container}>
      {view.previewOnlyIds.has(route.id) && (
        <p>
          <PreviewPending label="未公開" action="publishRoute" id={route.id}>
            公開する
          </PreviewPending>
        </p>
      )}
      <Breadcrumbs
        items={[
          { name: "ルート", path: paths.routes() },
          { name: route.title, path: paths.route(route.slug) },
        ]}
      />
      <PageHeader title={route.title} lead={route.description} />
      <Section id="stops" title="立ち寄る場所">
        <div className={page.stack}>
          <PositionSketch
            spots={stops.map((st) => st.spot)}
            connect
            title={`${route.title}の立ち寄り順と位置関係`}
          />
          <ol className={s.stops}>
            {stops.map((st, i) => (
              <li key={`${st.spot.id}-${st.order}`} className={s.stop}>
                <span className={s.number} aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className={list.title}>
                  {view.previewOnlyIds.has(st.spot.id) && (
                    <PreviewPending
                      label="未公開"
                      action="publishSpot"
                      id={st.spot.id}
                    >
                      公開する
                    </PreviewPending>
                  )}
                  <Link href={paths.spot(st.spot.slug)} className={list.link}>
                    {st.spot.name}
                  </Link>
                </h3>
                <p className={list.text}>{st.spot.summary}</p>
                {st.note && <p className={list.text}>{st.note}</p>}
                {i < stops.length - 1 &&
                  (st.transportToNext !== null ||
                    st.durationMinutesToNext !== null) && (
                    <p className={s.leg}>
                      次へ: {st.transportToNext ?? "移動"}
                      {st.durationMinutesToNext !== null &&
                        ` 約${st.durationMinutesToNext}分`}
                    </p>
                  )}
              </li>
            ))}
          </ol>
          <p className={page.note}>
            移動手段・所要時間は目安です。運行状況や季節によって変わる場合があります。
          </p>
        </div>
      </Section>
      {(view.areas.length > 0 || view.themes.length > 0) && (
        <Section id="related" title="関連する地域・特集">
          <div className={page.stack}>
            {view.areas.length > 0 && (
              <AreaLinks areas={view.areas} label="関連する地域" />
            )}
            {view.themes.length > 0 && (
              <ul className={page.inlineList} aria-label="関連する特集">
                {view.themes.map((t) => (
                  <li key={t.id}>
                    <Link href={paths.theme(t.slug)}>特集: {t.name}</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Section>
      )}
    </article>
  )
}
