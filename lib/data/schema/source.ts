import { z } from "zod"
import {
  dateSchema,
  idSchema,
  nonEmptyText,
  reviewStatusSchema,
  urlSchema,
} from "./common"

export const sourceTypeSchema = z.enum([
  "review",
  "forumPost",
  "article",
  "video",
  "official",
  "other",
])

export const usageRightsStatusSchema = z.enum([
  "unconfirmed",
  "permitted",
  "restricted",
  "prohibited",
])

export const availabilitySchema = z.enum([
  "available",
  "removed",
  "private",
  "unknown",
])

export const sourceSchema = z.strictObject({
  id: idSchema,
  url: urlSchema,
  canonicalUrl: urlSchema.nullable(),
  title: nonEmptyText,
  platform: nonEmptyText,
  sourceType: sourceTypeSchema,
  /** BCP 47 language of the original text. Says nothing about the author. */
  language: z.string().regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/),
  publishedAt: dateSchema.nullable(),
  collectedAt: dateSchema,
  checkedAt: dateSchema.nullable(),
  /** Only what the author stated explicitly. Never inferred. */
  authorContext: z.string().nullable(),
  authorIdentifierHash: z.string().nullable(),
  usageRightsStatus: usageRightsStatusSchema,
  availability: availabilitySchema,
  duplicateGroupId: idSchema.nullable(),
  reviewStatus: reviewStatusSchema,
  notes: z.string().nullable(),
})
export type Source = z.infer<typeof sourceSchema>
