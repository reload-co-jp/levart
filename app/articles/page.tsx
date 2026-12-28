import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { ArticleList } from "@/components/sections/lists/lists"
import * as g from "@/components/sections/spot/spot-groups.css"
import { getPublicDataset } from "@/lib/data/production"
import { groupArticlesByPrefecture } from "@/lib/data/views"
import { pageMetadata } from "@/lib/metadata"
import { paths } from "@/lib/routing"

export const metadata: Metadata = pageMetadata({
  title: "国内旅行の記事一覧",
  description:
    "複数の出典と地域の背景から、日本の場所の価値を読み解く levart の編集記事。",
  path: paths.articles(),
})

const Page = () => {
  const pub = getPublicDataset()
  const groups = groupArticlesByPrefecture(pub)
  return (
    <div className={page.container}>
      <Breadcrumbs items={[{ name: "記事", path: paths.articles() }]} />
      <PageHeader title="国内旅行の記事" />
      {groups.length > 0 ? (
        groups.map(({ prefecture, articles }) => (
          <section key={prefecture?.slug ?? "multiple"} className={g.group}>
            <h2 className={g.heading}>
              {prefecture ? (
                <Link href={paths.area(prefecture.slug)}>
                  {prefecture.name}
                </Link>
              ) : (
                "複数の地域"
              )}
            </h2>
            <ArticleList
              articles={articles}
              images={pub.images}
              previewOnlyIds={pub.preview?.previewOnlyIds}
              headingLevel="h3"
            />
          </section>
        ))
      ) : (
        <p className={page.note}>現在、公開中の記事はありません。</p>
      )}
    </div>
  )
}

export default Page
