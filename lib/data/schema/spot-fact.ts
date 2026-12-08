import { z } from "zod"
import {
  dateSchema,
  idSchema,
  nonEmptyText,
  reviewStatusSchema,
  urlSchema,
} from "./common"

export const factTypeSchema = z.enum([
  "openingHours",
  "closedDays",
  "fee",
  "access",
  "reservation",
  "seasonalOperation",
  "other",
])
export type FactType = z.infer<typeof factTypeSchema>

/** Changeable practical information, kept apart from Spot basics. */
export const spotFactSchema = z.strictObject({
  id: idSchema,
  spotId: idSchema,
  factType: factTypeSchema,
  value: nonEmptyText,
  sourceUrl: urlSchema.nullable(),
  checkedAt: dateSchema.nullable(),
  validFrom: dateSchema.nullable(),
  validUntil: dateSchema.nullable(),
  needsRecheck: z.boolean(),
  reviewStatus: reviewStatusSchema,
  notes: z.string().nullable(),
})
export type SpotFact = z.infer<typeof spotFactSchema>
