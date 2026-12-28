import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import {
  CountTable,
  StatTiles,
  TagTable,
} from "@/components/sections/stats/stats-tables"
import * as s from "@/components/sections/stats/stats.css"
import { getPublicDataset } from "@/lib/data/production"
import { buildSiteStats } from "@/lib/data/stats-view"
import { formatDate } from "@/lib/format"
import { pageMetadata } from "@/lib/metadata"
import { paths } from "@/lib/routing"

export const metadata: Metadata = pageMetadata({
  title: "掲載データの統計",
  description:
    "levart が掲載しているスポット、参考にしたレビュー・出典、体験価値の記述を件数でまとめたページ。",
  path: paths.stats(),
})

const Page = () => {
  const pub = getPublicDataset()
  const stats = buildSiteStats(pub)
  const { overview } = stats
  const hasEvidence = overview.evidence > 0
  return (
    <div className={page.container}>
      <Breadcrumbs
        items={[{ name: "掲載データの統計", path: paths.stats() }]}
      />
      <PageHeader
        title="掲載データの統計"
        lead={`levart が確認して掲載しているデータを件数でまとめています（${formatDate(new Date().toISOString())}時点）。`}
      />

      <section className={page.section}>
        <h2 className={page.sectionHeading}>概要</h2>
        <StatTiles
          items={[
            { label: "掲載スポット", value: overview.spots, unit: "件" },
            { label: "記事", value: overview.articles, unit: "本" },
            {
              label: "参考にしたレビュー・出典",
              value: overview.reviewSources,
              unit: "件",
            },
            { label: "体験の記述", value: overview.evidence, unit: "件" },
            {
              label: "体験の記述があるスポット",
              value: overview.spotsWithEvidence,
              unit: "件",
            },
          ]}
        />
      </section>

      <section className={page.section}>
        <h2 className={page.sectionHeading}>参考にしたレビュー・出典</h2>
        {hasEvidence ? (
          <div className={s.tables}>
            <CountTable
              caption="出典の種類"
              head="種類"
              unit="出典"
              rows={stats.sources.byType}
            />
            <CountTable
              caption="原文の言語"
              head="言語"
              unit="出典"
              rows={stats.sources.byLanguage}
            />
            <CountTable
              caption="掲載媒体"
              head="媒体"
              unit="出典"
              rows={stats.sources.byPlatform}
            />
            <CountTable
              caption="公開年"
              head="年"
              unit="出典"
              rows={stats.sources.byYear}
            />
            <CountTable
              caption="投稿者自身の体験かどうか"
              head="区分"
              unit="記述"
              rows={stats.evidence.byFirsthand}
            />
            <CountTable
              caption="体験の種類"
              head="種類"
              unit="記述"
              rows={stats.evidence.byExperienceType}
            />
            <CountTable
              caption="記述の論調"
              head="論調"
              unit="記述"
              rows={stats.evidence.bySentiment}
            />
          </div>
        ) : (
          <p className={page.note}>現在、掲載しているレビューはありません。</p>
        )}
        <p className={page.note}>
          出典ごとの内容は
          <Link href={paths.reviews()}>参考にしたレビュー</Link>
          で確認できます。
        </p>
      </section>

      <section className={page.section}>
        <h2 className={page.sectionHeading}>体験価値</h2>
        {stats.aspectTags.length > 0 ? (
          <TagTable rows={stats.aspectTags} />
        ) : (
          <p className={page.note}>現在、体験価値が付いた記述はありません。</p>
        )}
      </section>

      <section className={page.section}>
        <h2 className={page.sectionHeading}>スポット</h2>
        <div className={s.tables}>
          <CountTable
            caption="都道府県"
            head="都道府県"
            unit="スポット"
            rows={stats.spots.byPrefecture}
          />
          <CountTable
            caption="ジャンル（複数該当あり）"
            head="ジャンル"
            unit="スポット"
            rows={stats.spots.byGenre}
          />
          <CountTable
            caption="スポットの種類"
            head="種類"
            unit="スポット"
            rows={stats.spots.bySpotType}
          />
        </div>
      </section>

      <section className={page.section}>
        <h2 className={page.sectionHeading}>数字の読み方</h2>
        <ul className={s.notes}>
          <li>
            件数は、levart
            が出典と内容を確認して掲載しているデータだけを数えたものです。旅行者全体の評価や、場所の人気・知名度を示すものではありません。
          </li>
          <li>
            表の並びは件数の多い順ではありません。掲載の有無や件数の多さは、場所の価値の高さを意味しません。
          </li>
          <li>
            1件の出典から複数のスポット・複数の記述を読み取ることがあるため、出典の数と記述の数は一致しません。同じ投稿者による複数の出典を、別々の人の評価としては扱っていません。
          </li>
          <li>
            英語で書かれた出典であっても、投稿者が海外からの旅行者であるとは限りません。
          </li>
          <li>
            体験価値は1件の記述に複数付くことがあります。「記述」はその体験価値が見られた記述の数、「スポット」はその記述があるスポットの数です。
          </li>
        </ul>
      </section>
    </div>
  )
}

export default Page
