import { style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

export const group = style({
  selectors: { "& + &": { marginTop: vars.space.xl } },
})

export const heading = style({
  marginBottom: vars.space.md,
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.lg,
  fontWeight: 500,
})
