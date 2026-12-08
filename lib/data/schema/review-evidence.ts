import { z } from "zod"
import {
  dateSchema,
  idSchema,
  nonEmptyText,
  reviewStatusSchema,
  tagIdSchema,
} from "./common"

export const firsthandStatusSchema = z.enum([
  "firsthand",
  "secondhand",
  "unclear",
])

export const experienceTypeSchema = z.enum([
  "visit",
  "stay",
  "dining",
  "transit",
  "event",
  "other",
])

export const sentimentSchema = z.enum([
  "positive",
  "mixed",
  "negative",
  "neutral",
  "unclear",
])

export const confidenceSchema = z.enum(["high", "medium", "low"])

/** A record of what a source says about a spot, not a verified fact. */
export const reviewEvidenceSchema = z.strictObject({
  id: idSchema,
  sourceId: idSchema,
  spotId: idSchema,
  firsthandStatus: firsthandStatusSchema,
  experienceType: experienceTypeSchema,
  experienceContext: z.string().nullable(),
  aspectTagIds: z.array(tagIdSchema),
  sentiment: sentimentSchema,
  evidenceSummary: nonEmptyText,
  expectationGap: z.string().nullable(),
  caveats: z.string().nullable(),
  effortReward: z.string().nullable(),
  spotMatchConfidence: confidenceSchema,
  reviewStatus: reviewStatusSchema,
  checkedAt: dateSchema.nullable(),
})
export type ReviewEvidence = z.infer<typeof reviewEvidenceSchema>
