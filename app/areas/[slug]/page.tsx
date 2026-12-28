import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { Section } from "@/components/elements/section"
import {
  AreaLinks,
  ArticleList,
  GenreLinks,
  RouteList,
} from "@/components/sections/lists/lists"
import { PositionSketch } from "@/components/sections/map/position-sketch"
import { SpotGroups } from "@/components/sections/spot/spot-groups"
import { SpotIndex } from "@/components/sections/spot/spot-index"
import { getPublicDataset } from "@/lib/data/production"
import {
  areasWithContent,
  genresWithContent,
  isAreaIndexable,
} from "@/lib/data/public-dataset"
import { listSpotCards } from "@/lib/data/spot-view"
import { buildAreaView } from "@/lib/data/views"
import { areaMetadataText, firstSpotImage, pageMetadata } from "@/lib/metadata"
import { paths, staticSlugParams } from "@/lib/routing"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = async () =>
  staticSlugParams(areasWithContent(getPublicDataset()).map((a) => a.slug))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const pub = getPublicDataset()
  const view = buildAreaView(pub, (await params).slug)
  if (!view) return { robots: { index: false } }
  return pageMetadata({
    ...areaMetadataText(pub, view.area, view.spots),
    path: paths.area(view.area.slug),
    image: firstSpotImage(pub, view.spots),
    index: isAreaIndexable(pub, view.area),
  })
}

const Page = async ({ params }: Props) => {
  const pub = getPublicDataset()
  const view = buildAreaView(pub, (await params).slug)
  if (!view) notFound()
  const { area, spots } = view
  const items = listSpotCards(pub, spots)
  const isCountry = area.areaType === "country"
  const children = view.childAreas.map((c) => c.area)
  const childNames = children.map((a) => a.name)
  const genres = genresWithContent(pub).filter((g) =>
    spots.some((s) => s.genreIds.includes(g.id))
  )
  const scope =
    childNames.length > 1
      ? `${childNames.slice(0, 5).join("・")}${childNames.length > 5 ? "など" : ""}`
      : area.name
  return (
    <div className={page.container}>
      <Breadcrumbs
        items={[
          { name: "地域", path: paths.areas() },
          ...[...view.linkedAncestors, area]
            .filter((a) => a.areaType !== "country" || a.id === area.id)
            .map((a) => ({ name: a.name, path: paths.area(a.slug) })),
        ]}
      />
      <PageHeader
        title={items.length > 0 ? `${area.name}の観光スポット` : area.name}
        lead={
          area.description ??
          (items.length > 0
            ? `${scope}で、出典と内容を確認できた${items.length}件を紹介しています。`
            : null)
        }
      />

      {children.length > 0 && (
        <Section
          id="child-areas"
          title={
            isCountry ? "都道府県から探す" : `${area.name}の市町村から探す`
          }
        >
          <AreaLinks areas={children} label="この中の地域" />
        </Section>
      )}

      {items.length > 0 && (
        <Section id="spots" title={`${area.name}のスポット一覧`}>
          <div className={page.stack}>
            {!isCountry && (
              <PositionSketch
                spots={spots}
                title={`${area.name}のスポットの位置関係`}
              />
            )}
            {isCountry ? (
              <SpotGroups items={items} headingLevel="h3" />
            ) : (
              <SpotIndex items={items} headingLevel="h3" />
            )}
          </div>
        </Section>
      )}

      {view.articles.length > 0 && (
        <Section id="articles" title={`${area.name}の記事`}>
          <ArticleList
            previewOnlyIds={pub.preview?.previewOnlyIds}
            articles={view.articles}
            images={pub.images}
          />
        </Section>
      )}

      {view.routes.length > 0 && (
        <Section id="routes" title="ルート">
          <RouteList
            previewOnlyIds={pub.preview?.previewOnlyIds}
            routes={view.routes}
          />
        </Section>
      )}

      {genres.length > 0 && (
        <Section id="genres" title="ジャンルから探す">
          <GenreLinks genres={genres} label="ジャンル" />
        </Section>
      )}
    </div>
  )
}

export default Page
