import { style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

export const figure = style({
  margin: 0,
})

export const svg = style({
  display: "block",
  width: "100%",
  height: "auto",
  background: vars.color.surface,
  border: `1px solid ${vars.color.rule}`,
})

export const caption = style({
  marginTop: vars.space.xs,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
})
