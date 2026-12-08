import { z } from "zod"
import {
  dateSchema,
  idSchema,
  nonEmptyText,
  publicationStatusSchema,
  slugSchema,
  urlSchema,
} from "./common"

export const spotTypeSchema = z.enum([
  "facility",
  "naturalFeature",
  "area",
  "experience",
  "other",
])

export const locationSchema = z.strictObject({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})

export const spotSchema = z.strictObject({
  id: idSchema,
  slug: slugSchema,
  name: nonEmptyText,
  alternateNames: z.array(nonEmptyText),
  summary: nonEmptyText,
  description: z.string().nullable(),
  spotType: spotTypeSchema,
  genreIds: z.array(idSchema),
  themeIds: z.array(idSchema),
  areaId: idSchema,
  address: z.string().nullable(),
  location: locationSchema.nullable(),
  officialUrl: urlSchema.nullable(),
  coverImageId: idSchema.nullable(),
  publicationStatus: publicationStatusSchema,
  createdAt: dateSchema,
  updatedAt: dateSchema,
})
export type Spot = z.infer<typeof spotSchema>
