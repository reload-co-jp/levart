import { style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

/** Rounded panel with a soft pastel wash. */
export const hero = style({
  width: `calc(100% - 2 * ${vars.layout.gutter})`,
  maxWidth: `calc(${vars.layout.contentWidth} - 2 * ${vars.layout.gutter})`,
  marginInline: "auto",
  marginTop: vars.space.md,
  borderRadius: vars.radius.lg,
  background: `linear-gradient(135deg, ${vars.color.accentSoft} 0%, #f2f7f8 50%, ${vars.color.lavender} 100%)`,
  overflow: "hidden",
})

/** Text and photo side by side; stacked on narrow screens. */
export const heroWithImage = style([
  hero,
  {
    display: "grid",
    "@media": {
      [media.md]: { gridTemplateColumns: "1fr 1fr" },
    },
  },
])

export const heroText = style({
  alignSelf: "center",
  padding: `${vars.space.lg} clamp(1.25rem, 4vw, 3rem)`,
})

export const heading = style({
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.display,
  fontWeight: 500,
  lineHeight: 1.45,
  letterSpacing: "0.02em",
  wordBreak: "auto-phrase",
})

export const lead = style({
  marginTop: vars.space.md,
  maxWidth: vars.layout.readingWidth,
})

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: vars.space.sm,
  marginTop: vars.space.lg,
})

const action = style({
  padding: "0.7em 1.6em",
  border: `1px solid ${vars.color.accent}`,
  borderRadius: vars.radius.pill,
  fontSize: vars.fontSize.sm,
  textDecoration: "none",
  transition: "background .3s, color .3s",
})

export const primary = style([
  action,
  {
    background: vars.color.accent,
    color: vars.color.accentInk,
    ":hover": { background: vars.color.surface, color: vars.color.accent },
  },
])

export const secondary = style([
  action,
  {
    background: vars.color.surface,
    color: vars.color.accent,
    ":hover": { background: vars.color.accent, color: vars.color.accentInk },
  },
])

export const heroFigure = style({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
})

export const heroImage = style({
  width: "100%",
  flex: 1,
  minHeight: 0,
  aspectRatio: "3 / 2",
  objectFit: "cover",
})

export const heroCaption = style({
  padding: `${vars.space.sm} ${vars.space.md}`,
  background: vars.color.surface,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
  lineHeight: 1.6,
})

export const emptyState = style({
  maxWidth: vars.layout.contentWidth,
  marginInline: "auto",
  marginBlock: vars.space.lg,
  paddingInline: vars.layout.gutter,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
  textAlign: "center",
})

export const more = style({
  marginTop: vars.space.lg,
})
