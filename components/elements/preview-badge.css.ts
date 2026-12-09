import { style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

/** Marks content that only appears in preview mode (`pnpm dev`). */
export const badge = style({
  display: "inline-block",
  marginRight: vars.space.sm,
  padding: `0 ${vars.space.xs}`,
  border: "1px dashed #8a5a00",
  background: "#fff4d6",
  color: "#6b4500",
  fontSize: vars.fontSize.xs,
  fontWeight: 400,
  lineHeight: 1.6,
  verticalAlign: "middle",
})

export const banner = style({
  margin: 0,
  padding: `${vars.space.xs} ${vars.layout.gutter}`,
  borderBottom: "1px dashed #8a5a00",
  background: "#fff4d6",
  color: "#6b4500",
  fontSize: vars.fontSize.sm,
  textAlign: "center",
})

export const action = style([
  badge,
  {
    borderStyle: "solid",
    cursor: "pointer",
    font: "inherit",
    fontSize: vars.fontSize.xs,
  },
])
