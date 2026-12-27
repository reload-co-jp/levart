import type { Metadata } from "next"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { ReviewSourceList } from "@/components/sections/review/review-source-list"
import { getPublicDataset } from "@/lib/data/production"
import { listReviewSources } from "@/lib/data/review-view"
import { pageMetadata } from "@/lib/metadata"
import { paths } from "@/lib/routing"

export const metadata: Metadata = pageMetadata({
  title: "参考にしたレビュー",
  description:
    "levart がスポットの紹介にあたって参考にした、旅行者の投稿・レビュー・記事などの出典と、そこから読み取った体験の一覧。",
  path: paths.reviews(),
})

const Page = () => {
  const pub = getPublicDataset()
  const items = listReviewSources(pub)
  return (
    <div className={page.container}>
      <Breadcrumbs
        items={[{ name: "参考にしたレビュー", path: paths.reviews() }]}
      />
      <PageHeader
        title="参考にしたレビュー"
        lead="スポットの紹介にあたって参考にした出典と、そこから読み取った体験の要約を、出典ごとにまとめています。いずれも個人の体験に基づく記述で、旅行者全体の評価や人気を示すものではありません。営業時間・料金などの実用情報は、各スポットのページで公式情報をもとに掲載しています。"
      />
      {items.length > 0 ? (
        <ReviewSourceList
          items={items}
          previewOnlyIds={pub.preview?.previewOnlyIds}
        />
      ) : (
        <p className={page.note}>現在、掲載しているレビューはありません。</p>
      )}
    </div>
  )
}

export default Page
