import type { Metadata } from "next"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { ThemeList } from "@/components/sections/lists/theme-list"
import { getPublicDataset } from "@/lib/data/production"
import { themesWithContent } from "@/lib/data/public-dataset"
import { pageMetadata } from "@/lib/metadata"
import { paths } from "@/lib/routing"

export const metadata: Metadata = pageMetadata({
  title: "特集から探す",
  description:
    "levart 編集部が設定した特集・切り口から、日本の場所と旅を探せます。",
  path: paths.themes(),
  index: themesWithContent(getPublicDataset()).length > 0,
})

const Page = () => {
  const themes = themesWithContent(getPublicDataset())
  return (
    <div className={page.container}>
      <Breadcrumbs items={[{ name: "特集", path: paths.themes() }]} />
      <PageHeader
        title="特集から探す"
        lead="編集部が設定した切り口から、場所や記事をたどれます。"
      />
      {themes.length > 0 ? (
        <ThemeList themes={themes} headingLevel="h2" />
      ) : (
        <p className={page.note}>現在、公開中の特集はありません。</p>
      )}
    </div>
  )
}

export default Page
