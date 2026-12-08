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
  borderTop: `1px solid ${vars.color.rule}`,
  selectors: { "&:first-child": { borderTop: "none", paddingTop: 0 } },
  "@media": {
    [media.md]: { gridTemplateColumns: "1fr 16rem", alignItems: "start" },
  },
})

export const text = style({ minWidth: 0 })

export const area = style({
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
})

export const name = style({
  fontFamily: vars.font.serif,
  fontSize: vars.fontSize.xl,
  fontWeight: 600,
  lineHeight: 1.4,
})

export const link = style({
  textDecoration: "none",
  ":hover": { textDecoration: "underline" },
})

export const summary = style({
  marginTop: vars.space.xs,
  maxWidth: vars.layout.readingWidth,
})

export const thumb = style({
  width: "100%",
  aspectRatio: "3 / 2",
  objectFit: "cover",
  "@media": {
    [media.md]: { gridRow: 1, gridColumn: 2 },
  },
})
