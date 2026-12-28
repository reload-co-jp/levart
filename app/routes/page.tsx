import type { Metadata } from "next"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { RouteList } from "@/components/sections/lists/lists"
import { getPublicDataset } from "@/lib/data/production"
import { pageMetadata } from "@/lib/metadata"
import { paths } from "@/lib/routing"

export const metadata: Metadata = pageMetadata({
  title: "ルート",
  description: "levart で紹介している場所をつないだ、回遊・旅行ルート。",
  path: paths.routes(),
  index: getPublicDataset().routes.length > 0,
})

const Page = () => {
  const { routes, preview } = getPublicDataset()
  return (
    <div className={page.container}>
      <Breadcrumbs items={[{ name: "ルート", path: paths.routes() }]} />
      <PageHeader title="ルート" />
      {routes.length > 0 ? (
        <RouteList
          routes={routes}
          headingLevel="h2"
          previewOnlyIds={preview?.previewOnlyIds}
        />
      ) : (
        <p className={page.note}>現在、公開中のルートはありません。</p>
      )}
    </div>
  )
}

export default Page
