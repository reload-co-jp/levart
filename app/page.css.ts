import { style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

export const hero = style({
  maxWidth: vars.layout.contentWidth,
  marginInline: "auto",
  paddingInline: vars.layout.gutter,
  paddingBlock: `${vars.space.xl} ${vars.space.lg}`,
})

export const heading = style({
  fontFamily: vars.font.serif,
  fontSize: vars.fontSize.display,
  fontWeight: 600,
  lineHeight: 1.35,
  letterSpacing: "0.02em",
  maxWidth: "16em",
})

export const lead = style({
  marginTop: vars.space.md,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.lg,
  maxWidth: vars.layout.readingWidth,
})

export const pillars = style({
  display: "grid",
  gap: vars.space.lg,
  width: `calc(100% - 2 * ${vars.layout.gutter})`,
  maxWidth: `calc(${vars.layout.contentWidth} - 2 * ${vars.layout.gutter})`,
  marginInline: "auto",
  paddingBlock: vars.space.lg,
  paddingInline: 0,
  listStyle: "none",
  borderTop: `1px solid ${vars.color.rule}`,
  "@media": {
    [media.md]: { gridTemplateColumns: "repeat(3, 1fr)" },
  },
})

export const pillarName = style({
  fontFamily: vars.font.latin,
  fontSize: vars.fontSize.lg,
  letterSpacing: "0.04em",
})

export const pillarText = style({
  marginTop: vars.space.xs,
  fontSize: vars.fontSize.sm,
})

export const emptyState = style({
  maxWidth: vars.layout.contentWidth,
  marginInline: "auto",
  marginBlock: vars.space.lg,
  paddingInline: vars.layout.gutter,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
})

export const more = style({
  marginTop: vars.space.md,
  fontSize: vars.fontSize.sm,
})
