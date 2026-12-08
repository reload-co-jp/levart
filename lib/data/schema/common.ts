import { z } from "zod"

/** Lowercase letters, digits and hyphens, e.g. `spot-kiyomizu`. */
export const idSchema = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "ID は英小文字・数字・ハイフンで指定する"
  )

/** AspectTag IDs are camelCase keys such as `natureConnection`. */
export const tagIdSchema = z
  .string()
  .regex(/^[a-z][a-zA-Z0-9]*$/, "タグ ID は camelCase で指定する")

export const slugSchema = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "slug は英小文字・数字・ハイフンで指定する"
  )

/** `YYYY-MM-DD` or a full ISO 8601 date-time with offset. */
export const dateSchema = z.union([
  z.iso.date(),
  z.iso.datetime({ offset: true }),
])

export const urlSchema = z.url({ protocol: /^https?$/ })

export const nonEmptyText = z.string().trim().min(1)

export const publicationStatusSchema = z.enum([
  "draft",
  "inReview",
  "published",
  "archived",
])
export type PublicationStatus = z.infer<typeof publicationStatusSchema>

export const reviewStatusSchema = z.enum(["unreviewed", "approved", "rejected"])
export type ReviewStatus = z.infer<typeof reviewStatusSchema>

/** Fields shared by editorial master data (Genre, Theme). */
export const masterFields = {
  id: idSchema,
  slug: slugSchema,
  name: nonEmptyText,
  description: z.string().nullable(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
}
