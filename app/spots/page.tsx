import type { Metadata } from "next"
import * as page from "@/components/elements/page.css"
import { SpotIndex } from "@/components/sections/spot/spot-index"
import { getPublicDataset } from "@/lib/data/production"
import { listSpotSummaries } from "@/lib/data/spot-view"
import { paths } from "@/lib/routing"
import * as s from "./page.css"

export const metadata: Metadata = {
  title: "スポット",
  description:
    "levart が出典と内容を確認して紹介している、日本各地の場所・施設・体験の一覧。",
  alternates: { canonical: paths.spots() },
}

const Page = () => (
  <div className={page.container}>
    <header className={s.header}>
      <h1 className={s.heading}>スポット</h1>
      <p className={s.lead}>
        出典と内容を確認できた場所を、地域ごとに掲載しています。掲載の有無や順序は、人気や評価の高さを示すものではありません。
      </p>
    </header>
    <SpotIndex items={listSpotSummaries(getPublicDataset())} />
  </div>
)

export default Page
