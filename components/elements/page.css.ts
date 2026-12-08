import { style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

/** Page-level column shared by content pages. */
export const container = style({
  width: "100%",
  maxWidth: vars.layout.contentWidth,
  marginInline: "auto",
  paddingInline: vars.layout.gutter,
})

export const reading = style({
  maxWidth: vars.layout.readingWidth,
})

export const section = style({
  paddingBlock: vars.space.lg,
  borderTop: `1px solid ${vars.color.rule}`,
  "@media": {
    [media.md]: {
      display: "grid",
      gridTemplateColumns: "14rem 1fr",
      columnGap: vars.space.lg,
    },
  },
})

export const sectionHeading = style({
  fontFamily: vars.font.serif,
  fontSize: vars.fontSize.lg,
  fontWeight: 600,
  lineHeight: 1.5,
  marginBottom: vars.space.md,
})

export const sectionBody = style({
  minWidth: 0,
  maxWidth: vars.layout.readingWidth,
})

export const note = style({
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
})

export const label = style({
  display: "inline-block",
  fontSize: vars.fontSize.xs,
  letterSpacing: "0.04em",
  color: vars.color.inkMuted,
})

export const pagePad = style({
  paddingBlock: vars.space.xl,
})

export const stack = style({
  display: "grid",
  gap: vars.space.lg,
})

export const inlineList = style({
  display: "flex",
  flexWrap: "wrap",
  gap: `${vars.space.xs} ${vars.space.md}`,
  listStyle: "none",
  padding: 0,
})
