import { style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

export const list = style({
  listStyle: "none",
  padding: 0,
})

export const item = style({
  display: "grid",
  gap: vars.space.md,
  paddingBlock: vars.space.lg,
  borderTop: `1px dashed ${vars.color.rule}`,
  selectors: { "&:first-child": { borderTop: "none", paddingTop: 0 } },
  "@media": {
    [media.md]: { gridTemplateColumns: "1fr 16rem", alignItems: "start" },
  },
})

export const text = style({ minWidth: 0 })

export const area = style({
  display: "inline-block",
  marginBottom: vars.space.xs,
  padding: `2px ${vars.space.sm}`,
  border: `1px solid ${vars.color.button}`,
  borderRadius: vars.radius.pill,
  color: vars.color.ink,
  fontSize: vars.fontSize.xs,
  lineHeight: 1.4,
})

export const name = style({
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.lg,
  fontWeight: 500,
  lineHeight: 1.4,
})

export const link = style({
  textDecoration: "none",
  ":hover": { color: vars.color.accent },
})

export const summary = style({
  marginTop: vars.space.xs,
  maxWidth: vars.layout.readingWidth,
})

export const thumb = style({
  width: "100%",
  aspectRatio: "3 / 2",
  objectFit: "cover",
  borderRadius: vars.radius.lg,
  border: `1px solid ${vars.color.rule}`,
  transition: "transform .3s, opacity .3s",
  "@media": {
    [media.md]: { gridRow: 1, gridColumn: 2 },
  },
})
