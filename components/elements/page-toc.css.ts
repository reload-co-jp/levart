import { globalStyle, style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

export const nav = style({
  marginBlock: vars.space.md,
  padding: `${vars.space.md} clamp(1.25rem, 4vw, 2.5rem)`,
  border: `1px solid ${vars.color.rule}`,
  borderRadius: vars.radius.md,
  fontSize: vars.fontSize.sm,
})

export const heading = style({
  marginBottom: vars.space.xs,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
})

export const list = style({
  display: "flex",
  flexWrap: "wrap",
  gap: `${vars.space.xs} ${vars.space.lg}`,
  listStyle: "none",
  padding: 0,
})

globalStyle(`${list} a`, {
  display: "inline-block",
  paddingBlock: vars.space.xs,
  color: vars.color.accent,
})
