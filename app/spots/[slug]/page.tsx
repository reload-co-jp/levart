import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { JsonLd } from "@/components/elements/json-ld"
import { SpotDetail } from "@/components/sections/spot/spot-detail"
import { getPublicDataset } from "@/lib/data/production"
import { buildSpotView, findPublicSpot } from "@/lib/data/spot-view"
import { paths, staticSlugParams } from "@/lib/routing"
import { breadcrumbJsonLd, spotJsonLd } from "@/lib/structured-data"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = async () =>
  staticSlugParams(getPublicDataset().spots.map((s) => s.slug))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { slug } = await params
  const pub = getPublicDataset()
  const spot = findPublicSpot(pub, slug)
  if (!spot) return { robots: { index: false } }
  const image = pub.images.find((i) => i.id === spot.coverImageId)
  return {
    title: spot.name,
    description: spot.summary,
    alternates: { canonical: paths.spot(spot.slug) },
    openGraph: {
      type: "article",
      title: spot.name,
      description: spot.summary,
      url: paths.spot(spot.slug),
      images: image ? [{ url: image.file.path, alt: image.alt }] : undefined,
    },
  }
}

const Page = async ({ params }: Props) => {
  const { slug } = await params
  const view = buildSpotView(getPublicDataset(), slug)
  if (!view) notFound()
  return (
    <>
      <JsonLd data={spotJsonLd(view)} />
      <JsonLd
        data={breadcrumbJsonLd([
          ...view.areaPath.map((a) => ({
            name: a.name,
            path: paths.area(a.slug),
          })),
          { name: view.spot.name, path: paths.spot(view.spot.slug) },
        ])}
      />
      <SpotDetail view={view} />
    </>
  )
}

export default Page
