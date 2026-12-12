import Link from "next/link"
import { FC } from "react"
import { JsonLd } from "@/components/elements/json-ld"
import { Section } from "@/components/elements/section"
import * as page from "@/components/elements/page.css"
import {
  ArticleList,
  AreaLinks,
  RouteList,
} from "@/components/sections/lists/lists"
import { ThemeList } from "@/components/sections/lists/theme-list"
import { SpotIndex } from "@/components/sections/spot/spot-index"
import { getPublicDataset } from "@/lib/data/production"
import { listSpotSummaries } from "@/lib/data/spot-view"
import { buildHomeView } from "@/lib/data/views"
import { paths } from "@/lib/routing"
import { SITE_SUBCOPY } from "@/lib/site"
import { websiteJsonLd } from "@/lib/structured-data"
import * as s from "./page.css"

const PILLARS = [
  { name: "Discover", text: "世界や地域の視点から、新しい魅力を発見する。" },
  { name: "Reframe", text: "当たり前だと思っていた日本の価値を捉え直す。" },
  { name: "Explore", text: "発見を、実際の旅や体験につなげる。" },
]

const More: FC<{ href: string; children: string }> = ({ href, children }) => (
  <p className={s.more}>
    <Link href={href} className={page.pillButton}>
      {children}
    </Link>
  </p>
)

const Page: FC = () => {
  const pub = getPublicDataset()
  const home = buildHomeView(pub)
  const spotIds = new Set(home.spots.map((sp) => sp.id))
  const spotItems = listSpotSummaries(pub).filter((i) => spotIds.has(i.spot.id))
  const hasContent = home.spots.length > 0 || home.articles.length > 0

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <section className={s.hero}>
        <h1 className={s.heading}>{SITE_SUBCOPY}</h1>
        <p className={s.lead}>
          海外メディアや旅行者の体験、地域の歴史・文化・自然など複数の視点から、日本の場所や旅の価値を捉え直します。
        </p>
        <span className={s.scroll} aria-hidden="true" lang="en">
          SCROLL
        </span>
      </section>
      <ul className={s.pillars}>
        {PILLARS.map((p) => (
          <li key={p.name} className={s.pillar}>
            <p className={s.pillarName} lang="en">
              {p.name}
            </p>
            <p className={s.pillarText}>{p.text}</p>
          </li>
        ))}
      </ul>

      {!hasContent && (
        <p className={s.emptyState}>
          現在、公開中のスポット・記事はありません。出典と内容を確認したものから順次掲載します。
        </p>
      )}

      {hasContent && (
        <div className={page.container}>
          {home.articles.length > 0 && (
            <Section centered id="home-articles" title="新しい記事">
              <ArticleList
                previewOnlyIds={pub.preview?.previewOnlyIds}
                articles={home.articles}
                images={pub.images}
              />
              <More href={paths.articles()}>記事一覧へ</More>
            </Section>
          )}
          {spotItems.length > 0 && (
            <Section centered id="home-spots" title="最近更新したスポット">
              <SpotIndex items={spotItems} headingLevel="h3" />
              <More href={paths.spots()}>
                スポット一覧へ（ジャンル・体験価値で探す）
              </More>
            </Section>
          )}
          {home.themes.length > 0 && (
            <Section centered id="home-themes" title="特集">
              <ThemeList themes={home.themes} />
            </Section>
          )}
          {home.areas.length > 0 && (
            <Section centered id="home-areas" title="地域から探す">
              <AreaLinks areas={home.areas} label="地域" />
              <More href={paths.areas()}>地域一覧へ</More>
            </Section>
          )}
          {home.routes.length > 0 && (
            <Section centered id="home-routes" title="ルート">
              <RouteList
                previewOnlyIds={pub.preview?.previewOnlyIds}
                routes={home.routes}
              />
            </Section>
          )}
        </div>
      )}
    </>
  )
}

export default Page
