import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { RouteDetail } from "@/components/sections/route/route-detail"
import { getPublicDataset } from "@/lib/data/production"
import { buildRouteView } from "@/lib/data/views"
import { firstSpotImage, pageMetadata } from "@/lib/metadata"
import { paths, staticSlugParams } from "@/lib/routing"
import { JsonLd } from "@/components/elements/json-ld"
import { breadcrumbJsonLd } from "@/lib/structured-data"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = async () =>
  staticSlugParams(getPublicDataset().routes.map((r) => r.slug))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const pub = getPublicDataset()
  const view = buildRouteView(pub, (await params).slug)
  if (!view) return { robots: { index: false } }
  return pageMetadata({
    title: view.route.title,
    description:
      view.route.description ??
      `${view.stops.map((s) => s.spot.name).join("、")}をめぐるルート。`,
    path: paths.route(view.route.slug),
    image: firstSpotImage(
      pub,
      view.stops.map((s) => s.spot)
    ),
  })
}

const Page = async ({ params }: Props) => {
  const view = buildRouteView(getPublicDataset(), (await params).slug)
  if (!view) notFound()
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "ルート", path: paths.routes() },
          { name: view.route.title, path: paths.route(view.route.slug) },
        ])}
      />
      <RouteDetail view={view} />
    </>
  )
}

export default Page
