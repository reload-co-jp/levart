import { style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

export const list = style({
  listStyle: "none",
  padding: 0,
})

export const row = style({
  display: "grid",
  gap: vars.space.sm,
  paddingBlock: vars.space.md,
  borderTop: `1px solid ${vars.color.rule}`,
  selectors: { "&:first-child": { borderTop: "none", paddingTop: 0 } },
})

export const rowWithImage = style({
  "@media": {
    [media.md]: {
      gridTemplateColumns: "1fr 12rem",
      alignItems: "start",
      columnGap: vars.space.lg,
    },
  },
})

export const kicker = style({
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
  letterSpacing: "0.02em",
})

export const title = style({
  fontFamily: vars.font.serif,
  fontSize: vars.fontSize.lg,
  fontWeight: 600,
  lineHeight: 1.5,
})

export const link = style({
  textDecoration: "none",
  ":hover": { textDecoration: "underline" },
})

export const text = style({
  fontSize: vars.fontSize.sm,
  maxWidth: vars.layout.readingWidth,
})

export const thumb = style({
  width: "100%",
  aspectRatio: "3 / 2",
  objectFit: "cover",
  "@media": {
    [media.md]: { gridRow: "1 / span 3", gridColumn: 2 },
  },
})

export const inline = style({
  display: "flex",
  flexWrap: "wrap",
  gap: `${vars.space.xs} ${vars.space.md}`,
  listStyle: "none",
  padding: 0,
})
