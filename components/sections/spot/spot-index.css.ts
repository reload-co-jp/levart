import { style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

export const list = style({
  display: "grid",
  gap: vars.space.md,
  listStyle: "none",
  padding: 0,
  "@media": {
    [media.sm]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
    [media.lg]: {
      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
      gap: vars.space.lg,
    },
  },
})

/** The whole card is clickable through the link's `::after`. */
export const item = style({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  border: `1px solid ${vars.color.rule}`,
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  transition: "box-shadow .3s",
  ":hover": { boxShadow: vars.shadow.soft },
  ":focus-within": { boxShadow: vars.shadow.soft },
})

export const thumb = style({
  width: "100%",
  aspectRatio: "3 / 2",
  objectFit: "cover",
})

/** Keeps the grid even for spots without a cleared photo. */
export const noImage = style({
  display: "block",
  aspectRatio: "3 / 2",
  background: `linear-gradient(135deg, ${vars.color.accentSoft}, ${vars.color.lavender})`,
  opacity: 0.45,
})

export const text = style({
  padding: vars.space.md,
  minWidth: 0,
})

export const area = style({
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
  lineHeight: 1.4,
})

export const name = style({
  marginTop: vars.space.xs,
  fontFamily: vars.font.rounded,
  fontSize: "1.125rem",
  fontWeight: 500,
  lineHeight: 1.5,
})

export const link = style({
  textDecoration: "none",
  ":hover": { color: vars.color.accent },
  "::after": { content: '""', position: "absolute", inset: 0 },
})

export const summary = style({
  marginTop: vars.space.xs,
  fontSize: vars.fontSize.sm,
  lineHeight: 1.7,
})
