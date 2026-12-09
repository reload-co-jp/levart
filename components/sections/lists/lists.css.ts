import { globalStyle, style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

export const list = style({
  listStyle: "none",
  padding: 0,
})

export const row = style({
  display: "grid",
  gap: vars.space.sm,
  paddingBlock: vars.space.lg,
  borderTop: `1px dashed ${vars.color.rule}`,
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
  letterSpacing: "0.04em",
  paddingLeft: vars.space.sm,
  borderLeft: `1px solid ${vars.color.ink}`,
  lineHeight: 1.4,
})

export const title = style({
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.lg,
  fontWeight: 500,
  lineHeight: 1.5,
})

export const link = style({
  textDecoration: "none",
  ":hover": { color: vars.color.accent },
})

export const text = style({
  fontSize: vars.fontSize.sm,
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
    [media.md]: { gridRow: "1 / span 3", gridColumn: 2 },
  },
})

/** Pill-shaped links, e.g. area names. */
export const inline = style({
  display: "flex",
  flexWrap: "wrap",
  gap: vars.space.sm,
  listStyle: "none",
  padding: 0,
})

globalStyle(`${inline} a`, {
  display: "inline-block",
  padding: `${vars.space.xs} ${vars.space.md}`,
  border: `1px solid ${vars.color.button}`,
  borderRadius: vars.radius.pill,
  background: vars.color.surface,
  fontSize: vars.fontSize.sm,
  textDecoration: "none",
  transition: "background .3s, color .3s, border-color .3s",
})

globalStyle(`${inline} a:hover`, {
  background: vars.color.accentSoft,
  borderColor: vars.color.accentSoft,
  color: vars.color.ink,
})
