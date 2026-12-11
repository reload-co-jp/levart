import { style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

export const tiles = style({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))",
  gap: vars.space.md,
  margin: 0,
})

export const tile = style({
  padding: vars.space.md,
  border: `1px solid ${vars.color.rule}`,
  borderRadius: vars.radius.lg,
})

export const tileLabel = style({
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
})

export const tileValue = style({
  marginTop: vars.space.xs,
  marginLeft: 0,
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.display,
  fontWeight: 500,
  lineHeight: 1.2,
  fontVariantNumeric: "tabular-nums",
})

export const tileUnit = style({
  marginLeft: "0.2em",
  fontSize: vars.fontSize.sm,
  fontWeight: 400,
})

export const tables = style({
  display: "grid",
  alignItems: "start",
  gap: vars.space.lg,
  marginBottom: vars.space.lg,
  "@media": {
    [media.md]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
  },
})

export const table = style({
  width: "100%",
  borderCollapse: "collapse",
  fontSize: vars.fontSize.sm,
})

export const caption = style({
  marginBottom: vars.space.sm,
  textAlign: "left",
  fontWeight: 500,
})

export const cell = style({
  padding: `${vars.space.xs} ${vars.space.sm}`,
  borderBottom: `1px solid ${vars.color.rule}`,
  textAlign: "left",
  fontWeight: 400,
})

export const headCell = style([cell, { color: vars.color.inkMuted }])

export const number = style([
  cell,
  {
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
])

export const headNumber = style([number, { color: vars.color.inkMuted }])

export const notes = style({
  display: "grid",
  gap: vars.space.xs,
  paddingLeft: "1.2em",
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
})
