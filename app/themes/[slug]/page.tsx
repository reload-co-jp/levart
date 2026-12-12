import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { Section } from "@/components/elements/section"
import { ArticleList, RouteList } from "@/components/sections/lists/lists"
import { SpotIndex } from "@/components/sections/spot/spot-index"
import { getPublicDataset } from "@/lib/data/production"
import { themesWithContent } from "@/lib/data/public-dataset"
import { listSpotSummaries } from "@/lib/data/spot-view"
import { buildThemeView } from "@/lib/data/views"
import { firstSpotImage, pageMetadata } from "@/lib/metadata"
import { paths, staticSlugParams } from "@/lib/routing"
import { JsonLd } from "@/components/elements/json-ld"
import { breadcrumbJsonLd } from "@/lib/structured-data"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = async () =>
  staticSlugParams(themesWithContent(getPublicDataset()).map((t) => t.slug))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const pub = getPublicDataset()
  const view = buildThemeView(pub, (await params).slug)
  if (!view) return { robots: { index: false } }
  return pageMetadata({
    title: view.theme.name,
    description:
      view.theme.description ??
      `特集「${view.theme.name}」で紹介している場所と記事。`,
    path: paths.theme(view.theme.slug),
    image: firstSpotImage(pub, view.spots),
  })
}

const Page = async ({ params }: Props) => {
  const pub = getPublicDataset()
  const view = buildThemeView(pub, (await params).slug)
  if (!view) notFound()
  const spotIds = new Set(view.spots.map((s) => s.id))
  const items = listSpotSummaries(pub).filter((i) => spotIds.has(i.spot.id))
  return (
    <div className={page.container}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "特集", path: paths.themes() },
          { name: view.theme.name, path: paths.theme(view.theme.slug) },
        ])}
      />
      <PageHeader
        title={view.theme.name}
        kicker={<Link href={paths.themes()}>特集</Link>}
        lead={view.theme.description}
      />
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
          <SpotIndex items={items} headingLevel="h3" />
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
