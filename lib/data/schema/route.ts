import { z } from "zod"
import {
  idSchema,
  nonEmptyText,
  publicationStatusSchema,
  slugSchema,
} from "./common"

export const routeStopSchema = z.strictObject({
  spotId: idSchema,
  order: z.number().int().min(1),
  transportToNext: z.string().nullable(),
  durationMinutesToNext: z.number().int().min(0).nullable(),
  note: z.string().nullable(),
})

export const routeSchema = z.strictObject({
  id: idSchema,
  slug: slugSchema,
  title: nonEmptyText,
  description: z.string().nullable(),
  areaIds: z.array(idSchema),
  themeIds: z.array(idSchema),
  publicationStatus: publicationStatusSchema,
  stops: z.array(routeStopSchema).min(1),
})
export type Route = z.infer<typeof routeSchema>
