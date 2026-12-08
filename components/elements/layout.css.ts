import { style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

const container = {
  width: "100%",
  maxWidth: vars.layout.contentWidth,
  marginInline: "auto",
  paddingInline: vars.layout.gutter,
}

export const header = style({
  borderBottom: `1px solid ${vars.color.rule}`,
  background: vars.color.paper,
})

export const headerInner = style({
  ...container,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  gap: `${vars.space.xs} ${vars.space.md}`,
  paddingBlock: vars.space.md,
})

export const title = style({
  fontFamily: vars.font.latin,
  fontSize: vars.fontSize.xl,
  fontWeight: 400,
  letterSpacing: "0.04em",
  lineHeight: 1.2,
})

export const titleLink = style({
  textDecoration: "none",
})

export const tagline = style({
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
  "@media": {
    [media.md]: { fontSize: vars.fontSize.sm },
  },
})

export const main = style({
  flex: 1,
})

export const footer = style({
  borderTop: `1px solid ${vars.color.rule}`,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
})

export const footerInner = style({
  ...container,
  paddingBlock: vars.space.lg,
})

export const nav = style({
  width: "100%",
  fontSize: vars.fontSize.sm,
  display: "flex",
  flexWrap: "wrap",
  gap: `${vars.space.xs} ${vars.space.md}`,
  "@media": {
    [media.md]: { width: "auto", marginLeft: "auto" },
  },
})
