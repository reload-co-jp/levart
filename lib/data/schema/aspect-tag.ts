import { z } from "zod"
import { nonEmptyText, tagIdSchema } from "./common"

/** Experience value extracted from ReviewEvidence. Not a Theme. */
export const aspectTagSchema = z.strictObject({
  id: tagIdSchema,
  name: nonEmptyText,
  description: z.string().nullable(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
})
export type AspectTag = z.infer<typeof aspectTagSchema>
