import type { Metadata } from "next"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { Section } from "@/components/elements/section"
import { SpotFilter } from "@/components/sections/spot/spot-filter"
import { getPublicDataset } from "@/lib/data/production"
import { listSpotCards } from "@/lib/data/spot-view"
import { GenreLinks } from "@/components/sections/lists/lists"
import { genresWithContent } from "@/lib/data/public-dataset"
import { pageMetadata } from "@/lib/metadata"
import { paths } from "@/lib/routing"

export const metadata: Metadata = pageMetadata({
  title: "日本各地の観光スポット一覧（都道府県・ジャンル別）",
  description:
    "levart が出典と内容を確認して紹介している、日本各地の場所・施設・体験の一覧。ジャンルや体験価値から探せます。",
  path: paths.spots(),
})

const Page = () => {
  const pub = getPublicDataset()
  const items = listSpotCards(pub)
  const usedTags = new Set(items.flatMap((i) => i.aspectTagIds))
  return (
    <div className={page.container}>
      <Breadcrumbs items={[{ name: "スポット", path: paths.spots() }]} />
      <PageHeader
        title="日本各地の観光スポット"
        lead="出典と内容を確認できた場所を、地域ごとに掲載しています。掲載の有無や順序は、人気や評価の高さを示すものではありません。"
      />
      <SpotFilter
        items={items}
        genres={genresWithContent(pub).map(({ id, name }) => ({ id, name }))}
        aspectTags={pub.aspectTags
          .filter((t) => usedTags.has(t.id))
          .map(({ id, name }) => ({ id, name }))}
      />
      <Section id="genres" title="ジャンル別に見る">
        <GenreLinks genres={genresWithContent(pub)} label="ジャンル" />
      </Section>
    </div>
  )
}

export default Page
