import { z } from "zod"
import { idSchema, nonEmptyText, slugSchema } from "./common"

export const areaTypeSchema = z.enum([
  "country",
  "prefecture",
  "municipality",
  "locality",
  "region",
  "other",
])

export const areaSchema = z.strictObject({
  id: idSchema,
  slug: slugSchema,
  name: nonEmptyText,
  areaType: areaTypeSchema,
  parentId: idSchema.nullable(),
  description: z.string().nullable(),
  sortOrder: z.number().int(),
})
export type Area = z.infer<typeof areaSchema>
