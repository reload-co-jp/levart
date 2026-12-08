import { describe, expect, it } from "vitest"
import { FACT_RECHECK_AFTER_DAYS } from "../policy"
import { getFactStatus } from "../spot-fact"
import type { SpotFact } from "../schema"
import { NOW } from "./helpers"

const fact = (overrides: Partial<SpotFact>): SpotFact => ({
  id: "fx-fact",
  spotId: "fx-spot",
  factType: "fee",
  value: "【架空】",
  sourceUrl: "https://example.com/",
  checkedAt: "2026-11-01",
  validFrom: null,
  validUntil: null,
  needsRecheck: false,
  reviewStatus: "approved",
  notes: null,
  ...overrides,
})

describe("getFactStatus", () => {
  it("is current when recently checked", () => {
    expect(getFactStatus(fact({}), NOW)).toBe("current")
  })

  it("is unverified when not approved or never checked", () => {
    expect(getFactStatus(fact({ reviewStatus: "unreviewed" }), NOW)).toBe(
      "unverified"
    )
    expect(getFactStatus(fact({ reviewStatus: "rejected" }), NOW)).toBe(
      "unverified"
    )
    expect(getFactStatus(fact({ checkedAt: null }), NOW)).toBe("unverified")
  })

  it(`needs recheck after ${FACT_RECHECK_AFTER_DAYS} days without validUntil`, () => {
    // NOW is 2026-12-01 (JST). 180 days earlier is 2026-06-04.
    expect(getFactStatus(fact({ checkedAt: "2026-06-04" }), NOW)).toBe(
      "current"
    )
    expect(getFactStatus(fact({ checkedAt: "2026-06-03" }), NOW)).toBe(
      "needsRecheck"
    )
  })

  it("uses the configurable threshold", () => {
    expect(getFactStatus(fact({ checkedAt: "2026-11-01" }), NOW, 10)).toBe(
      "needsRecheck"
    )
  })

  it("does not apply the age rule while validUntil covers today", () => {
    expect(
      getFactStatus(
        fact({ checkedAt: "2025-01-01", validUntil: "2027-03-31" }),
        NOW
      )
    ).toBe("current")
  })

  it("honours the manual needsRecheck flag even when fresh", () => {
    expect(getFactStatus(fact({ needsRecheck: true }), NOW)).toBe(
      "needsRecheck"
    )
  })

  it("is expired after validUntil and not yet valid before validFrom", () => {
    expect(getFactStatus(fact({ validUntil: "2026-11-30" }), NOW)).toBe(
      "expired"
    )
    expect(getFactStatus(fact({ validUntil: "2026-12-01" }), NOW)).toBe(
      "current"
    )
    expect(getFactStatus(fact({ validFrom: "2026-12-02" }), NOW)).toBe(
      "notYetValid"
    )
  })

  it("compares dates on the Japan calendar", () => {
    // 2026-11-30T16:00Z is already 2026-12-01 in JST.
    const justAfterMidnightJst = new Date("2026-11-30T16:00:00Z")
    expect(
      getFactStatus(fact({ validFrom: "2026-12-01" }), justAfterMidnightJst)
    ).toBe("current")
  })
})
