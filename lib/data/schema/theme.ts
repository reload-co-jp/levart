import { z } from "zod"
import { masterFields } from "./common"

/** An editorial feature / angle set by the editors. Not an AspectTag. */
export const themeSchema = z.strictObject({ ...masterFields })
export type Theme = z.infer<typeof themeSchema>
