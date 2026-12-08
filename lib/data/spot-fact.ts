import { toJstDay } from "./dates"
import { FACT_RECHECK_AFTER_DAYS } from "./policy"
import type { SpotFact } from "./schema"

/**
 * - `current`      confirmed and within its validity; show with checked date
 * - `needsRecheck` show only with a clear "要再確認" note, never as settled
 * - `unverified`   not approved or never checked; do not show the value as fact
 * - `notYetValid`  / `expired`: outside its period; not current information
 */
export type FactStatus =
  "current" | "needsRecheck" | "unverified" | "notYetValid" | "expired"

export const getFactStatus = (
  fact: SpotFact,
  now: Date,
  recheckAfterDays: number = FACT_RECHECK_AFTER_DAYS
): FactStatus => {
  if (fact.reviewStatus !== "approved" || fact.checkedAt === null) {
    return "unverified"
  }
  const today = toJstDay(now)
  if (fact.validFrom !== null && toJstDay(fact.validFrom) > today) {
    return "notYetValid"
  }
  if (fact.validUntil !== null && toJstDay(fact.validUntil) < today) {
    return "expired"
  }
  if (fact.needsRecheck) return "needsRecheck"
  if (
    fact.validUntil === null &&
    today - toJstDay(fact.checkedAt) > recheckAfterDays
  ) {
    return "needsRecheck"
  }
  return "current"
}

/** Whether the value may be shown as present-day information at all. */
export const isFactShownAsCurrent = (status: FactStatus) =>
  status === "current" || status === "needsRecheck"
