import type { Metadata } from "next"
import Link from "next/link"
import { FC } from "react"
import { JsonLd } from "@/components/elements/json-ld"
import { Section } from "@/components/elements/section"
import { StoredImage } from "@/components/elements/stored-image"
import * as page from "@/components/elements/page.css"
import {
  ArticleList,
  AreaLinks,
  GenreLinks,
  RouteList,
} from "@/components/sections/lists/lists"
import { ThemeList } from "@/components/sections/lists/theme-list"
import { SpotIndex } from "@/components/sections/spot/spot-index"
import { getPublicDataset } from "@/lib/data/production"
import { listSpotCards } from "@/lib/data/spot-view"
import { buildHomeView, imageById } from "@/lib/data/views"
import { pageMetadata } from "@/lib/metadata"
import { paths } from "@/lib/routing"
import { SITE_DESCRIPTION, SITE_SUBCOPY, SITE_TITLE } from "@/lib/site"
import { websiteJsonLd } from "@/lib/structured-data"
import * as s from "./page.css"

/** The newest article that has a cover photo, shown in the hero. */
const heroOf = (pub: ReturnType<typeof getPublicDataset>) => {
  for (const article of buildHomeView(pub).articles) {
    const image = imageById(pub, article.coverImageId)
    if (image) return { article, image }
  }
  return null
}

export const generateMetadata = (): Metadata => ({
  ...pageMetadata({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path: paths.home(),
    image: heroOf(getPublicDataset())?.image,
  }),
  // The site name is already part of the title.
  title: { absolute: SITE_TITLE },
})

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
  const hero = heroOf(pub)
  const spotItems = listSpotCards(pub, home.spots)
  const hasContent = home.spots.length > 0 || home.articles.length > 0

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <section className={hero ? s.heroWithImage : s.hero}>
        <div className={s.heroText}>
          <h1 className={s.heading}>{SITE_SUBCOPY}</h1>
          <p className={s.lead}>
            海外メディアや旅行者の体験、地域の歴史・文化・自然。複数の視点から日本の観光スポットを捉え直す、国内旅行メディアです。
          </p>
          {hasContent && (
            <p className={s.actions}>
              <Link href={paths.areas()} className={s.primary}>
                地域から探す
              </Link>
              <Link href={paths.spots()} className={s.secondary}>
                スポット一覧
              </Link>
            </p>
          )}
        </div>
        {hero && (
          <figure className={s.heroFigure}>
            <StoredImage
              image={hero.image}
              className={s.heroImage}
              priority
              sizes="(min-width: 72em) 536px, (min-width: 48em) 46vw, 92vw"
            />
            <figcaption className={s.heroCaption}>
              <Link href={paths.article(hero.article.slug)}>
                {hero.article.title}
              </Link>
              <br />
              {hero.image.creditText}（{hero.image.license}）
            </figcaption>
          </figure>
        )}
      </section>

      {!hasContent && (
        <p className={s.emptyState}>
          現在、公開中のスポット・記事はありません。出典と内容を確認したものから順次掲載します。
        </p>
      )}

      {hasContent && (
        <div className={page.container}>
          {home.areas.length > 0 && (
            <Section id="home-areas" title="都道府県から探す">
              <AreaLinks areas={home.areas} label="都道府県" />
            </Section>
          )}
          {home.genres.length > 0 && (
            <Section id="home-genres" title="ジャンルから探す">
              <GenreLinks genres={home.genres} label="ジャンル" />
            </Section>
          )}
          {home.articles.length > 0 && (
            <Section id="home-articles" title="新しい記事">
              <ArticleList
                previewOnlyIds={pub.preview?.previewOnlyIds}
                articles={home.articles}
                images={pub.images}
              />
              <More href={paths.articles()}>記事一覧へ</More>
            </Section>
          )}
          {spotItems.length > 0 && (
            <Section id="home-spots" title="最近更新したスポット">
              <SpotIndex items={spotItems} headingLevel="h3" />
              <More href={paths.spots()}>スポット一覧へ</More>
            </Section>
          )}
          {home.themes.length > 0 && (
            <Section id="home-themes" title="特集">
              <ThemeList themes={home.themes} />
            </Section>
          )}
          {home.routes.length > 0 && (
            <Section id="home-routes" title="ルート">
              <RouteList
                previewOnlyIds={pub.preview?.previewOnlyIds}
                routes={home.routes}
              />
            </Section>
          )}
          <Section id="home-about" title="levartについて">
            <p>
              levart（travel
              の逆読み）は、当たり前だと思っていた日本の価値を、外からの視点と確認できた出典をもとに捉え直すメディアです。体験談・事実・編集部の解釈を区別して掲載しています。
            </p>
            <More href={paths.about()}>編集方針を読む</More>
          </Section>
        </div>
      )}
    </>
  )
}

export default Page
