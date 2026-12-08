import { globalStyle, style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

export const tree = style({
  listStyle: "none",
  paddingLeft: 0,
  display: "grid",
  gap: vars.space.xs,
})

globalStyle(`${tree} ${tree}`, {
  paddingLeft: vars.space.lg,
  marginTop: vars.space.xs,
  borderLeft: `1px solid ${vars.color.rule}`,
})
