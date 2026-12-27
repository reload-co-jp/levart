import { globalStyle, style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

export const nav = style({
  display: "grid",
  gap: vars.space.lg,
  "@media": {
    [media.md]: { gridTemplateColumns: "2fr 1.5fr 1fr" },
  },
})

export const heading = style({
  marginBottom: vars.space.sm,
  color: vars.color.ink,
  fontSize: vars.fontSize.sm,
  fontWeight: 600,
})

export const list = style({
  display: "flex",
  flexWrap: "wrap",
  gap: `${vars.space.xs} ${vars.space.md}`,
  listStyle: "none",
  padding: 0,
})

globalStyle(`${list} a`, {
  display: "inline-block",
  paddingBlock: vars.space.xs,
})
