import { FC } from "react"
import type { PublicSpotFact } from "@/lib/data/public-dataset"
import { factTypeLabels, formatDate } from "@/lib/format"
import * as s from "./spot.css"

/**
 * Practical information confirmed from official sources. `needsRecheck`
 * values are marked and never shown as settled facts.
 */
export const SpotFacts: FC<{ facts: PublicSpotFact[] }> = ({ facts }) => (
  <dl className={s.factList}>
    {facts.map((fact) => (
      <div key={fact.id} className={s.row}>
        <dt className={s.detailTerm}>{factTypeLabels[fact.factType]}</dt>
        <dd className={s.factValue}>
          {fact.status === "needsRecheck" && (
            <span className={s.recheck}>要再確認</span>
          )}
          {fact.value}
          <small className={s.factSource}>
            {fact.status === "needsRecheck" ? "最終確認" : "確認"}{" "}
            {formatDate(fact.checkedAt!)}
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
