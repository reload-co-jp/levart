import { FC } from "react"
import { Section } from "@/components/elements/section"
import * as page from "@/components/elements/page.css"
import type { SpotView } from "@/lib/data/spot-view"
import { formatDate, spotTypeLabels } from "@/lib/format"
import { EvidenceList } from "./evidence-list"
import { SourceLink } from "./source-link"
import { SpotFacts } from "./spot-facts"
import * as s from "./spot.css"

export const SpotDetail: FC<{ view: SpotView }> = ({ view }) => {
  const {
    spot,
    areaPath,
    genres,
    themes,
    coverImage,
    evidence,
    facts,
    sources,
  } = view
  return (
    <article className={page.container}>
      <header className={s.header}>
        {areaPath.length > 0 && (
          <ol className={s.breadcrumb} aria-label="所在地域">
            {areaPath.map((area) => (
              <li key={area.id}>{area.name}</li>
            ))}
          </ol>
        )}
        <h1 className={s.name}>{spot.name}</h1>
        {spot.alternateNames.length > 0 && (
          <p className={s.alternateNames}>
            別名: {spot.alternateNames.join("、")}
          </p>
        )}
        <p className={s.summary}>{spot.summary}</p>
        <ul className={s.tags} aria-label="分類">
          <li className={s.tag}>{spotTypeLabels[spot.spotType]}</li>
          {genres.map((g) => (
            <li key={g.id} className={s.tag}>
              {g.name}
            </li>
          ))}
          {themes.map((t) => (
            <li key={t.id} className={s.tag}>
              特集: {t.name}
            </li>
          ))}
        </ul>
      </header>

      {coverImage && (
        <figure className={s.figure}>
          <img
            src={coverImage.file.path}
            alt={coverImage.alt}
            className={s.image}
          />
          <figcaption className={s.caption}>
            {coverImage.creditText}（{coverImage.license}）
          </figcaption>
        </figure>
      )}

      {spot.description && (
        <Section id="editorial" title="編集部による説明">
          <p>{spot.description}</p>
        </Section>
      )}

      {evidence.length > 0 && (
        <Section id="evidence" title="確認できた体験の記述">
          <p className={page.note}>
            公開されている投稿・記事のうち、場所と内容を確認できたものの要約です。いずれも個人の体験に基づく記述であり、旅行者全体の評価や人気を示すものではありません。
          </p>
          <EvidenceList evidence={evidence} />
        </Section>
      )}

      <Section id="visit" title="訪問のための情報">
        <div className={s.stack}>
          {facts.length > 0 ? (
            <SpotFacts facts={facts} />
          ) : (
            <p className={page.note}>
              公式情報で確認できた実用情報は、まだ掲載していません。
            </p>
          )}
          {spot.address && <p>所在地: {spot.address}</p>}
          {spot.officialUrl && (
            <p>
              <a href={spot.officialUrl} rel="noopener noreferrer">
                公式サイト
              </a>
            </p>
          )}
          <p className={page.note}>
            営業時間・料金などは変更される場合があります。訪問前に公式情報をご確認ください。
          </p>
        </div>
      </Section>

      <Section id="sources" title="出典と確認について">
        <div className={s.stack}>
          {sources.length > 0 && (
            <ol className={s.sourceList}>
              {sources.map((source) => (
                <li key={source.id}>
                  <SourceLink source={source} />（{source.platform}）
                </li>
              ))}
            </ol>
          )}
          <p className={page.note}>
            投稿の言語は、投稿者の国籍や居住地を示すものではありません。投稿者の属性は、本人が明示している場合のみ記載しています。
          </p>
          {view.lastCheckedAt && (
            <p className={page.note}>
              最終確認日: {formatDate(view.lastCheckedAt)}
            </p>
          )}
        </div>
      </Section>
    </article>
  )
}
