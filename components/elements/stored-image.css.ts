import { style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

/** Shown behind the image while it loads. */
export const base = style({
  backgroundColor: vars.color.rule,
})

/**
 * Used when width/height are unknown: reserve a 3:2 box so the layout does
 * not move when the image arrives. Slot classes may set their own ratio.
 */
export const unknownSize = style({
  width: "100%",
  aspectRatio: "3 / 2",
  objectFit: "cover",
})
