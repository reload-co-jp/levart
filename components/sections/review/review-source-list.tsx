import { FC } from "react"
import Link from "next/link"
import * as page from "@/components/elements/page.css"
import { PreviewPending } from "@/components/elements/preview-action"
import type { ReviewSourceView } from "@/lib/data/review-view"
import {
  experienceTypeLabels,
  firsthandLabels,
  formatDate,
  formatLanguage,
  sourceTypeLabels,
} from "@/lib/format"
import { paths } from "@/lib/routing"
import { SourceLink } from "../spot/source-link"
import * as s from "../spot/spot.css"
import * as r from "./review.css"

/**
 * One panel per source: the source itself, then what was taken from it for
 * each spot. Summaries are attributed to the source, not presented as fact.
 */
export const ReviewSourceList: FC<{
  items: ReviewSourceView[]
  /** Preview mode only: records that are not public yet. */
  previewOnlyIds?: ReadonlySet<string>
}> = ({ items, previewOnlyIds }) => (
  <ol className={r.list}>
    {items.map(({ source, evidence }) => (
      <li key={source.id} className={page.section}>
        <h2 className={page.sectionHeading}>
          {previewOnlyIds?.has(source.id) && (
            <PreviewPending
              label="未承認"
              action="approveSource"
              id={source.id}
            >
              確認済みにする
            </PreviewPending>
          )}
          <SourceLink source={source} />
        </h2>
        <p className={s.sourceLine}>
          {sourceTypeLabels[source.sourceType]}・{source.platform}・原文:{" "}
          {formatLanguage(source.language)}
          {source.publishedAt && `・公開 ${formatDate(source.publishedAt)}`}
          {source.checkedAt && `・確認 ${formatDate(source.checkedAt)}`}
        </p>
        {source.authorContext && (
          <p className={s.sourceLine}>投稿者について: {source.authorContext}</p>
        )}
        <ol className={s.evidenceList}>
          {evidence.map((ev) => (
            <li key={ev.id} className={s.evidence}>
              <p className={s.evidenceMeta}>
                {previewOnlyIds?.has(ev.id) && (
                  <PreviewPending
                    label="未承認"
                    action="approveEvidence"
                    id={ev.id}
                  >
                    確認済みにする
                  </PreviewPending>
                )}
                <Link href={paths.spot(ev.spot.slug)}>{ev.spot.name}</Link>・
                {firsthandLabels[ev.firsthandStatus]}・
                {experienceTypeLabels[ev.experienceType]}
                {ev.experienceContext && `・${ev.experienceContext}`}
              </p>
              <p className={s.evidenceSummary}>{ev.evidenceSummary}</p>
              {ev.aspectTags.length > 0 && (
                <ul className={s.tags} aria-label="この記述に見られる体験価値">
                  {ev.aspectTags.map((t) => (
                    <li key={t.id} className={s.tag}>
                      {t.name}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </li>
    ))}
  </ol>
)
