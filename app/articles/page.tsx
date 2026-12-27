import type { Metadata } from "next"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { ArticleList } from "@/components/sections/lists/lists"
import { getPublicDataset } from "@/lib/data/production"
import { listArticles } from "@/lib/data/views"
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
  const articles = listArticles(pub)
  return (
    <div className={page.container}>
      <Breadcrumbs items={[{ name: "記事", path: paths.articles() }]} />
      <PageHeader title="国内旅行の記事" />
      {articles.length > 0 ? (
        <ArticleList
          articles={articles}
          images={pub.images}
          previewOnlyIds={pub.preview?.previewOnlyIds}
          headingLevel="h2"
        />
      ) : (
        <p className={page.note}>現在、公開中の記事はありません。</p>
      )}
    </div>
  )
}

export default Page
