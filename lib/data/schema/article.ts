import { z } from "zod"
import {
  dateSchema,
  idSchema,
  nonEmptyText,
  publicationStatusSchema,
  slugSchema,
} from "./common"

/**
 * `null` = not yet set (not checked). `none` = checked, no commercial
 * relationship. Published articles must not be `null`.
 */
export const commercialDisclosureSchema = z
  .enum(["none", "advertisement", "sponsored", "affiliate"])
  .nullable()

export const spotRoleSchema = z.enum(["main", "related", "nearby"])

export const articleFrontmatterSchema = z.strictObject({
  id: idSchema,
  slug: slugSchema,
  title: nonEmptyText,
  description: nonEmptyText,
  seoTitle: nonEmptyText.nullable().default(null),
  publicationStatus: publicationStatusSchema,
  publishedAt: dateSchema.nullable(),
  updatedAt: dateSchema.nullable(),
  author: z.string().nullable().default(null),
  editor: z.string().nullable().default(null),
  spotRefs: z
    .array(z.strictObject({ spotId: idSchema, role: spotRoleSchema }))
    .default([]),
  themeIds: z.array(idSchema).default([]),
  areaIds: z.array(idSchema).default([]),
  sourceIds: z.array(idSchema).default([]),
  coverImageId: idSchema.nullable().default(null),
  commercialDisclosure: commercialDisclosureSchema,
  commercialPartner: z.string().nullable().default(null),
})
export type ArticleFrontmatter = z.infer<typeof articleFrontmatterSchema>

export type Article = ArticleFrontmatter & {
  /** MDX body without frontmatter. */
  body: string
  /** Path relative to the dataset root, for error messages. */
  filePath: string
}
