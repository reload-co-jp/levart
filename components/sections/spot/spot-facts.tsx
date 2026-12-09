import { FC } from "react"
import { PreviewPending } from "@/components/elements/preview-action"
import type { PublicSpotFact } from "@/lib/data/public-dataset"
import { factTypeLabels, formatDate } from "@/lib/format"
import * as s from "./spot.css"

/**
 * Practical information confirmed from official sources. `needsRecheck`
 * values are marked and never shown as settled facts. `unverified` values
 * only reach this list in preview mode.
 */
export const SpotFacts: FC<{
  facts: PublicSpotFact[]
  /** Preview mode only: records that are not public yet. */
  previewOnlyIds?: ReadonlySet<string>
}> = ({ facts, previewOnlyIds }) => (
  <dl className={s.factList}>
    {facts.map((fact) => (
      <div key={fact.id} className={s.row}>
        <dt className={s.detailTerm}>{factTypeLabels[fact.factType]}</dt>
        <dd className={s.factValue}>
          {(fact.status === "unverified" || previewOnlyIds?.has(fact.id)) && (
            <PreviewPending
              label={fact.status === "unverified" ? "未確認" : "未承認"}
              action="approveFact"
              id={fact.id}
            >
              確認済みにする
            </PreviewPending>
          )}
          {fact.status === "needsRecheck" && (
            <span className={s.recheck}>要再確認</span>
          )}
          {fact.value}
          <small className={s.factSource}>
            {fact.checkedAt === null
              ? "確認日なし"
              : `${fact.status === "needsRecheck" ? "最終確認" : "確認"} ${formatDate(fact.checkedAt)}`}
            {fact.validUntil && `・${formatDate(fact.validUntil)}まで有効`}
            {fact.sourceUrl && (
              <>
                ・
                <a href={fact.sourceUrl} rel="noopener noreferrer">
                  確認元
                </a>
              </>
            )}
          </small>
        </dd>
      </div>
    ))}
  </dl>
)
