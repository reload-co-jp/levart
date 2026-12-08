import { FC } from "react"
import { getPublicDataset } from "@/lib/data/production"
import { SITE_SUBCOPY } from "@/lib/site"
import * as s from "./page.css"

const PILLARS = [
  { name: "Discover", text: "世界や地域の視点から、新しい魅力を発見する。" },
  { name: "Reframe", text: "当たり前だと思っていた日本の価値を捉え直す。" },
  { name: "Explore", text: "発見を、実際の旅や体験につなげる。" },
]

const Page: FC = () => {
  const pub = getPublicDataset()
  const hasContent = pub.spots.length > 0 || pub.articles.length > 0

  return (
    <>
      <section className={s.hero}>
        <h1 className={s.heading}>{SITE_SUBCOPY}</h1>
        <p className={s.lead}>
          海外メディアや旅行者の体験、地域の歴史・文化・自然など複数の視点から、日本の場所や旅の価値を捉え直します。
        </p>
      </section>
      <ul className={s.pillars}>
        {PILLARS.map((p) => (
          <li key={p.name}>
            <p className={s.pillarName} lang="en">
              {p.name}
            </p>
            <p className={s.pillarText}>{p.text}</p>
          </li>
        ))}
      </ul>
      {!hasContent && (
        <p className={s.emptyState}>
          現在、公開中のスポット・記事はありません。出典と内容を確認したものから順次掲載します。
        </p>
      )}
    </>
  )
}

export default Page
