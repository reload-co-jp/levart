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
  /** Where the coordinates were taken from, and when. */
  sourceUrl: urlSchema.optional(),
  checkedAt: dateSchema.optional(),
})

/**
 * Background written by the editors (history, culture, nature, region).
 * Sources behind it can be referenced; they are listed with the text.
 */
export const spotBackgroundSchema = z.strictObject({
  body: nonEmptyText,
  sourceIds: z.array(idSchema),
})

/**
 * Editorial text is the editors' own writing. It is kept apart from
 * ReviewEvidence (what travellers said) and SpotFact (checked facts).
 */
export const spotSchema = z.strictObject({
  id: idSchema,
  slug: slugSchema,
  name: nonEmptyText,
  alternateNames: z.array(nonEmptyText),
  /** One or two sentences for lists, cards and meta descriptions. */
  summary: nonEmptyText,
  /** Basic overview of the spot. Required to publish. */
  overview: nonEmptyText.nullable(),
  /** New way of seeing the place for readers in Japan; editorial view. */
  editorialPerspective: nonEmptyText.nullable(),
  background: spotBackgroundSchema.nullable(),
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
