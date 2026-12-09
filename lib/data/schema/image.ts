import { z } from "zod"
import {
  dateSchema,
  idSchema,
  nonEmptyText,
  reviewStatusSchema,
  urlSchema,
} from "./common"

export const LOCAL_IMAGE_PREFIX = "/images/"

/**
 * Where the file lives. Only local files under public/images/ for now;
 * other storage kinds can be added to this union later.
 */
export const imageFileSchema = z.discriminatedUnion("storage", [
  z.strictObject({
    storage: z.literal("local"),
    path: z
      .string()
      .startsWith(LOCAL_IMAGE_PREFIX, "画像は /images/ 配下のみ許可する")
      .refine((p) => !p.includes(".."), "パスに .. を含めない"),
  }),
])

export const rightsStatusSchema = z.enum(["unconfirmed", "cleared", "denied"])

export const imageSchema = z.strictObject({
  id: idSchema,
  file: imageFileSchema,
  alt: z.string(),
  /** Intrinsic pixel size; lets pages reserve space before the image loads. */
  width: z.number().int().positive().nullable(),
  height: z.number().int().positive().nullable(),
  spotIds: z.array(idSchema),
  articleIds: z.array(idSchema),
  sourceUrl: urlSchema.nullable(),
  creator: z.string().nullable(),
  creditText: nonEmptyText.nullable(),
  license: nonEmptyText.nullable(),
  licenseUrl: urlSchema.nullable(),
  usageTerms: z.string().nullable(),
  rightsStatus: rightsStatusSchema,
  reviewStatus: reviewStatusSchema,
  checkedAt: dateSchema.nullable(),
})
export type Image = z.infer<typeof imageSchema>
