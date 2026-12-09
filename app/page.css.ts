import { style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

/** Rounded panel with a soft pastel wash, standing in for a photo hero. */
export const hero = style({
  position: "relative",
  width: `calc(100% - 2 * ${vars.layout.gutter})`,
  maxWidth: `calc(${vars.layout.contentWidth} - 2 * ${vars.layout.gutter})`,
  marginInline: "auto",
  marginTop: vars.space.lg,
  padding: `${vars.space.xl} clamp(1.25rem, 6vw, 4rem)`,
  borderRadius: vars.radius.lg,
  background: `linear-gradient(135deg, ${vars.color.accentSoft} 0%, #f2f7f8 50%, ${vars.color.lavender} 100%)`,
  textAlign: "center",
  overflow: "hidden",
})

export const heading = style({
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.display,
  fontWeight: 500,
  lineHeight: 1.4,
  letterSpacing: "0.06em",
  maxWidth: "16em",
  marginInline: "auto",
})

export const lead = style({
  marginTop: vars.space.md,
  marginInline: "auto",
  color: vars.color.ink,
  fontSize: vars.fontSize.md,
  maxWidth: vars.layout.readingWidth,
  "@media": {
    [media.md]: { fontSize: vars.fontSize.lg },
  },
})

/** Vertical "SCROLL" cue at the right edge of the hero (wide screens). */
export const scroll = style({
  display: "none",
  position: "absolute",
  right: vars.space.md,
  bottom: vars.space.md,
  color: "#777676",
  fontSize: vars.fontSize.xs,
  letterSpacing: "0.1em",
  writingMode: "vertical-lr",
  "@media": {
    [media.md]: { display: "block" },
  },
  "::after": {
    content: '""',
    display: "block",
    width: "1px",
    height: "48px",
    marginTop: vars.space.sm,
    marginInline: "auto",
    background: "#777676",
  },
})

export const pillars = style({
  display: "grid",
  gap: vars.space.md,
  width: `calc(100% - 2 * ${vars.layout.gutter})`,
  maxWidth: `calc(${vars.layout.contentWidth} - 2 * ${vars.layout.gutter})`,
  marginInline: "auto",
  paddingBlock: vars.space.lg,
  paddingInline: 0,
  listStyle: "none",
  "@media": {
    [media.md]: { gridTemplateColumns: "repeat(3, 1fr)", gap: vars.space.lg },
  },
})

export const pillar = style({
  padding: vars.space.lg,
  background: vars.color.surface,
  borderRadius: vars.radius.lg,
  textAlign: "center",
})

export const pillarName = style({
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.lg,
  letterSpacing: "0.08em",
  "::after": {
    content: '""',
    display: "block",
    width: "24px",
    height: "2px",
    margin: `${vars.space.sm} auto 0`,
    borderRadius: "2px",
    background: vars.color.accent,
  },
})

export const pillarText = style({
  marginTop: vars.space.sm,
  fontSize: vars.fontSize.sm,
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
