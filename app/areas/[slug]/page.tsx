import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { Section } from "@/components/elements/section"
import { ArticleList, RouteList } from "@/components/sections/lists/lists"
import { PositionSketch } from "@/components/sections/map/position-sketch"
import { SpotIndex } from "@/components/sections/spot/spot-index"
import { getPublicDataset } from "@/lib/data/production"
import { areasWithContent } from "@/lib/data/public-dataset"
import { listSpotSummaries } from "@/lib/data/spot-view"
import { buildAreaView } from "@/lib/data/views"
import { firstSpotImage, pageMetadata, withPrefecture } from "@/lib/metadata"
import { paths, staticSlugParams } from "@/lib/routing"
import { JsonLd } from "@/components/elements/json-ld"
import { breadcrumbJsonLd } from "@/lib/structured-data"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = async () =>
  staticSlugParams(areasWithContent(getPublicDataset()).map((a) => a.slug))

const describe = (name: string, description: string | null) =>
  description ?? `${name}で levart が紹介している場所・記事・ルート。`

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const pub = getPublicDataset()
  const view = buildAreaView(pub, (await params).slug)
  if (!view) return { robots: { index: false } }
  return pageMetadata({
    title: withPrefecture(pub, view.area.name, view.area.id),
    description: describe(view.area.name, view.area.description),
    path: paths.area(view.area.slug),
    image: firstSpotImage(pub, view.spots),
  })
}

const Page = async ({ params }: Props) => {
  const pub = getPublicDataset()
  const view = buildAreaView(pub, (await params).slug)
  if (!view) notFound()
  const spotIds = new Set(view.spots.map((s) => s.id))
  const items = listSpotSummaries(pub).filter((i) => spotIds.has(i.spot.id))
  return (
    <div className={page.container}>
      <JsonLd
        data={breadcrumbJsonLd(
          [...view.linkedAncestors, view.area].map((a) => ({
            name: a.name,
            path: paths.area(a.slug),
          }))
        )}
      />
      <PageHeader
        title={view.area.name}
        kicker={
          view.linkedAncestors.length > 0 && (
            <nav aria-label="上位の地域">
              {view.linkedAncestors.map((a, i) => (
                <span key={a.id}>
                  {i > 0 && " / "}
                  <Link href={paths.area(a.slug)}>{a.name}</Link>
                </span>
              ))}
            </nav>
          )
        }
        lead={view.area.description}
      />

      {view.childAreas.length > 0 && (
        <Section id="child-areas" title="この中の地域">
          <ul className={page.inlineList}>
            {view.childAreas.map(({ area }) => (
              <li key={area.id}>
                <Link href={paths.area(area.slug)}>{area.name}</Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {view.articles.length > 0 && (
        <Section id="articles" title="記事">
          <ArticleList
            previewOnlyIds={pub.preview?.previewOnlyIds}
            articles={view.articles}
            images={pub.images}
          />
        </Section>
      )}

      {items.length > 0 && (
        <Section id="spots" title="スポット">
          <div className={page.stack}>
            <PositionSketch
              spots={view.spots}
              title={`${view.area.name}のスポットの位置関係`}
            />
            <SpotIndex items={items} headingLevel="h3" />
          </div>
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
    </div>
  )
}

export default Page
