import { FC } from "react"
import type { EvidenceView } from "@/lib/data/spot-view"
import {
  experienceTypeLabels,
  firsthandLabels,
  formatDate,
  formatLanguage,
} from "@/lib/format"
import { PreviewPending } from "@/components/elements/preview-action"
import { SourceLink } from "./source-link"
import * as s from "./spot.css"

/**
 * What individual sources say about the spot. Each item is attributed to its
 * source and is not presented as verified fact or as a general opinion.
 */
export const EvidenceList: FC<{
  evidence: EvidenceView[]
  /** Preview mode only: records that are not public yet. */
  previewOnlyIds?: ReadonlySet<string>
}> = ({ evidence, previewOnlyIds }) => (
  <ol className={s.evidenceList}>
    {evidence.map((ev) => {
      const details = [
        ["期待との差", ev.expectationGap],
        ["注意点", ev.caveats],
        ["手間と満足", ev.effortReward],
      ].filter((d): d is [string, string] => !!d[1])
      return (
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
            {firsthandLabels[ev.firsthandStatus]}・
            {experienceTypeLabels[ev.experienceType]}
            {ev.experienceContext && `・${ev.experienceContext}`}
          </p>
          <p className={s.evidenceSummary}>{ev.evidenceSummary}</p>
          {details.length > 0 && (
            <dl className={s.detailList}>
              {details.map(([term, value]) => (
                <div key={term} className={s.row}>
                  <dt className={s.detailTerm}>{term}</dt>
                  <dd className={s.detailValue}>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {ev.aspectTags.length > 0 && (
            <ul className={s.tags} aria-label="この記述に見られる体験価値">
              {ev.aspectTags.map((t) => (
                <li key={t.id} className={s.tag}>
                  {t.name}
                </li>
              ))}
            </ul>
          )}
          <p className={s.sourceLine}>
            出典: <SourceLink source={ev.source} />（{ev.source.platform}、原文:{" "}
            {formatLanguage(ev.source.language)}
            {ev.source.publishedAt &&
              `、公開 ${formatDate(ev.source.publishedAt)}`}
            {ev.checkedAt && `、確認 ${formatDate(ev.checkedAt)}`}）
          </p>
        </li>
      )
    })}
  </ol>
)
