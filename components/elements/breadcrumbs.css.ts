import { globalStyle, style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

export const nav = style({
  paddingTop: vars.space.md,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
})

export const list = style({
  display: "flex",
  flexWrap: "wrap",
  gap: vars.space.sm,
  listStyle: "none",
  padding: 0,
})

globalStyle(`${list} > li + li::before`, {
  content: '"›"',
  marginRight: vars.space.sm,
})
