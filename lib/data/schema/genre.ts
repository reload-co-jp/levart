import { z } from "zod"
import { masterFields } from "./common"

export const genreSchema = z.strictObject({ ...masterFields })
export type Genre = z.infer<typeof genreSchema>
