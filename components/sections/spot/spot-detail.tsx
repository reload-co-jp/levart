import Link from "next/link"
import { StoredImage } from "@/components/elements/stored-image"
import { FC } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { PageToc } from "@/components/elements/page-toc"
import { Paragraphs } from "@/components/elements/paragraphs"
import { PreviewBadge } from "@/components/elements/preview-badge"
import { PreviewActionButton } from "@/components/elements/preview-action"
import {
  ArticleList,
  RouteList,
  SpotLinkList,
} from "@/components/sections/lists/lists"
import { PositionSketch } from "@/components/sections/map/position-sketch"
import { mapLinks } from "@/lib/data/geo"
import { paths } from "@/lib/routing"
import { Section } from "@/components/elements/section"
import * as page from "@/components/elements/page.css"
import type { SpotView } from "@/lib/data/spot-view"
import { factHeadline, formatDate, spotTypeLabels } from "@/lib/format"
import { EvidenceList } from "./evidence-list"
import { SourceLink } from "./source-link"
import { SpotFacts } from "./spot-facts"
import { SpotIndex } from "./spot-index"
import * as s from "./spot.css"

export const SpotDetail: FC<{ view: SpotView }> = ({ view }) => {
  const {
    spot,
    areaPath,
    genres,
    themes,
    coverImage,
    evidence,
    facts,
    sources,
    previewOnlyIds,
  } = view
  const sourceBadge = (id: string) =>
    previewOnlyIds.has(id) && (
      <>
        <PreviewBadge>未確認の出典</PreviewBadge>
        <PreviewActionButton action="approveSource" id={id}>
          確認済みにする
        </PreviewActionButton>
      </>
    )
  const visitTitle = factHeadline(facts) || "訪問のための情報"
  const toc = [
    spot.overview && { id: "overview", title: "概要" },
    { id: "visit", title: visitTitle },
    evidence.length > 0 && { id: "evidence", title: "確認できた体験の記述" },
    spot.editorialPerspective && { id: "perspective", title: "編集部の視点" },
    spot.background && { id: "background", title: "背景" },
    view.nearby.length > 0 && { id: "nearby", title: "周辺のスポット" },
    view.sameArea.length > 0 && {
      id: "same-area",
      title: "同じ地域のスポット",
    },
    { id: "sources", title: "出典と確認について" },
  ].filter((item) => !!item)
  return (
    <article className={page.container}>
      <Breadcrumbs
        items={[
          ...areaPath
            .filter((a) => a.areaType !== "country")
            .map((a) => ({ name: a.name, path: paths.area(a.slug) })),
          { name: spot.name, path: paths.spot(spot.slug) },
        ]}
      />
      <header className={s.header}>
        <h1 className={s.name}>
          {previewOnlyIds.has(spot.id) && (
            <>
              <PreviewBadge>未公開</PreviewBadge>
              <PreviewActionButton action="publishSpot" id={spot.id}>
                公開する
              </PreviewActionButton>
            </>
          )}
          {spot.name}
        </h1>
        {spot.alternateNames.length > 0 && (
          <p className={s.alternateNames}>
            別名: {spot.alternateNames.join("、")}
          </p>
        )}
        <p className={s.summary}>{spot.summary}</p>
        <ul className={s.tags} aria-label="分類">
          <li className={s.tag}>{spotTypeLabels[spot.spotType]}</li>
          {genres.map((g) => (
            <li key={g.id} className={s.tag}>
              <Link href={paths.genre(g.slug)}>{g.name}</Link>
            </li>
          ))}
          {themes.map((t) => (
            <li key={t.id} className={s.tag}>
              <Link href={paths.theme(t.slug)}>特集: {t.name}</Link>
            </li>
          ))}
        </ul>
      </header>

      {coverImage && (
        <figure className={s.figure}>
          <StoredImage
            image={coverImage}
            className={s.image}
            priority
            sizes="(min-width: 72em) 1072px, 92vw"
          />
          <figcaption className={s.caption}>
            {coverImage.creditText}（{coverImage.license}）
          </figcaption>
        </figure>
      )}

      <PageToc items={toc} />

      {spot.overview && (
        <Section id="overview" title="概要">
          <Paragraphs text={spot.overview} className={s.prose} />
        </Section>
      )}

      <Section id="visit" title={visitTitle}>
        <div className={s.stack}>
          {facts.length > 0 ? (
            <SpotFacts facts={facts} previewOnlyIds={previewOnlyIds} />
          ) : (
            <p className={page.note}>
              公式情報で確認できた実用情報は、まだ掲載していません。
            </p>
          )}
          {spot.address && <p>所在地: {spot.address}</p>}
          {spot.location && (
            <p>
              地図で見る:{" "}
              <a
                href={mapLinks(spot.location).openStreetMap}
                rel="noopener noreferrer"
              >
                OpenStreetMap
              </a>
              {" ・ "}
              <a
                href={mapLinks(spot.location).googleMaps}
                rel="noopener noreferrer"
              >
                Google マップ
              </a>
            </p>
          )}
          {spot.officialUrl && (
            <p>
              <a href={spot.officialUrl} rel="noopener noreferrer">
                公式サイト
              </a>
            </p>
          )}
          <p className={page.note}>
            営業時間・料金などは変更される場合があります。訪問前に公式情報をご確認ください。
          </p>
        </div>
      </Section>

      {evidence.length > 0 && (
        <Section id="evidence" title="確認できた体験の記述">
          <p className={page.note}>
            公開されている投稿・記事のうち、場所と内容を確認できたものの要約です。いずれも個人の体験に基づく記述であり、旅行者全体の評価や人気を示すものではありません。
          </p>
          <EvidenceList evidence={evidence} previewOnlyIds={previewOnlyIds} />
        </Section>
      )}

      {spot.editorialPerspective && (
        <Section id="perspective" title="編集部の視点">
          <div className={s.stack}>
            <Paragraphs text={spot.editorialPerspective} className={s.prose} />
            <p className={page.note}>
              編集部による解釈です。投稿者の評価や、確認済みの事実とは区別しています。
            </p>
          </div>
        </Section>
      )}

      {spot.background && (
        <Section id="background" title="背景">
          <div className={s.stack}>
            <Paragraphs text={spot.background.body} className={s.prose} />
            {view.backgroundSources.length > 0 && (
              <div>
                <p className={page.note}>参考にした資料</p>
                <ol className={s.sourceList}>
                  {view.backgroundSources.map((source) => (
                    <li key={source.id}>
                      {sourceBadge(source.id)}
                      <SourceLink source={source} />（{source.platform}）
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </Section>
      )}

      {view.articles.length > 0 && (
        <Section id="articles" title="この場所を扱う記事">
          <ArticleList
            articles={view.articles}
            previewOnlyIds={previewOnlyIds}
          />
        </Section>
      )}

      {view.routes.length > 0 && (
        <Section id="routes" title="この場所を含むルート">
          <RouteList routes={view.routes} previewOnlyIds={previewOnlyIds} />
        </Section>
      )}

      {view.nearby.length > 0 && (
        <Section id="nearby" title="周辺のスポット">
          <div className={s.stack}>
            <PositionSketch
              spots={[spot, ...view.nearby.map((n) => n.spot)]}
              highlightId={spot.id}
              title={`${spot.name}と周辺スポットの位置関係`}
            />
            <SpotLinkList
              previewOnlyIds={previewOnlyIds}
              spots={view.nearby.map((n) => ({
                spot: n.spot,
                note: `直線距離 約${n.distanceKm < 1 ? n.distanceKm.toFixed(1) : Math.round(n.distanceKm)}km`,
              }))}
            />
          </div>
        </Section>
      )}

      {view.sameArea.length > 0 && (
        <Section id="same-area" title="同じ地域のスポット">
          <SpotIndex items={view.sameAreaCards} headingLevel="h3" />
        </Section>
      )}

      <Section id="sources" title="出典と確認について">
        <div className={s.stack}>
          {sources.length > 0 && (
            <ol className={s.sourceList}>
              {sources.map((source) => (
                <li key={source.id}>
                  {sourceBadge(source.id)}
                  <SourceLink source={source} />（{source.platform}）
                </li>
              ))}
            </ol>
          )}
          <p className={page.note}>
            投稿の言語は、投稿者の国籍や居住地を示すものではありません。投稿者の属性は、本人が明示している場合のみ記載しています。
          </p>
          {view.lastCheckedAt && (
            <p className={page.note}>
              最終確認日: {formatDate(view.lastCheckedAt)}
            </p>
          )}
        </div>
      </Section>
    </article>
  )
}
