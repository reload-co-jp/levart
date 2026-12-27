import Link from "next/link"
import { StoredImage } from "@/components/elements/stored-image"
import { FC, ReactNode } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PreviewPending } from "@/components/elements/preview-action"
import { PageHeader } from "@/components/elements/page-header"
import { Section } from "@/components/elements/section"
import { AreaLinks, SpotLinkList } from "@/components/sections/lists/lists"
import { SourceLink } from "@/components/sections/spot/source-link"
import * as spot from "@/components/sections/spot/spot.css"
import type { ArticleView } from "@/lib/data/views"
import { formatDate } from "@/lib/format"
import { paths } from "@/lib/routing"
import * as s from "./article.css"

const disclosureText = {
  none: null,
  advertisement: "広告",
  sponsored: "提供・タイアップ記事",
  affiliate: "この記事にはアフィリエイトリンクが含まれます",
} as const

const roleLabel = {
  main: "この記事で紹介",
  related: "関連",
  nearby: "周辺",
} as const

export const ArticleDetail: FC<{ view: ArticleView; body: ReactNode }> = ({
  view,
  body,
}) => {
  const { article, coverImage } = view
  const disclosure = article.commercialDisclosure
    ? disclosureText[article.commercialDisclosure]
    : null
  return (
    <article className={page.container}>
      {view.previewOnlyIds.has(article.id) && (
        <p>
          <PreviewPending
            label="未公開"
            action="publishArticle"
            id={article.id}
          >
            公開する
          </PreviewPending>
        </p>
      )}
      <Breadcrumbs
        items={[
          { name: "記事", path: paths.articles() },
          { name: article.title, path: paths.article(article.slug) },
        ]}
      />
      <PageHeader
        title={article.title}
        kicker={
          <span className={s.meta}>
            {article.publishedAt && <>公開 {formatDate(article.publishedAt)}</>}
            {article.updatedAt && article.updatedAt !== article.publishedAt && (
              <>・更新 {formatDate(article.updatedAt)}</>
            )}
            {article.author && <>・文 {article.author}</>}
          </span>
        }
        lead={article.description}
      />
      {disclosure && (
        <p className={s.disclosure}>
          {disclosure}
          {article.commercialPartner && `（${article.commercialPartner}）`}
        </p>
      )}
      {coverImage && (
        <figure className={spot.figure}>
          <StoredImage
            image={coverImage}
            className={spot.image}
            priority
            sizes="(min-width: 72em) 1072px, 92vw"
          />
          <figcaption className={spot.caption}>
            {coverImage.creditText}（{coverImage.license}）
          </figcaption>
        </figure>
      )}

      <div className={s.body}>{body}</div>

      {view.spotRefs.length > 0 && (
        <Section id="spots" title="この記事のスポット">
          <SpotLinkList
            previewOnlyIds={view.previewOnlyIds}
            spots={view.spotRefs.map((r) => ({
              spot: r.spot,
              note: roleLabel[r.role],
            }))}
          />
        </Section>
      )}

      {view.sources.length > 0 && (
        <Section id="sources" title="参照した出典">
          <ol className={spot.sourceList}>
            {view.sources.map((source) => (
              <li key={source.id}>
                {view.previewOnlyIds.has(source.id) && (
                  <PreviewPending
                    label="未確認の出典"
                    action="approveSource"
                    id={source.id}
                  >
                    確認済みにする
                  </PreviewPending>
                )}
                <SourceLink source={source} />（{source.platform}
                {source.checkedAt && `、確認 ${formatDate(source.checkedAt)}`}）
              </li>
            ))}
          </ol>
          <p className={page.note}>
            出典上の記述は投稿者・執筆者の体験や見解であり、編集部が独立して事実確認したものとは限りません。
          </p>
        </Section>
      )}

      {(view.areas.length > 0 || view.themes.length > 0) && (
        <Section id="related" title="関連する地域・特集">
          <div className={page.stack}>
            {view.areas.length > 0 && (
              <AreaLinks areas={view.areas} label="関連する地域" />
            )}
            {view.themes.length > 0 && (
              <ul className={page.inlineList} aria-label="関連する特集">
                {view.themes.map((t) => (
                  <li key={t.id}>
                    <Link href={paths.theme(t.slug)}>特集: {t.name}</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Section>
      )}
    </article>
  )
}
