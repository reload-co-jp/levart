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

/** White rounded panel laid on the gray page. */
export const section = style({
  marginBlock: vars.space.md,
  padding: `${vars.space.lg} clamp(1.25rem, 4vw, 2.5rem)`,
  background: vars.color.surface,
  borderRadius: vars.radius.lg,
  "@media": {
    [media.md]: { marginBlock: vars.space.lg },
  },
})

/** Heading with a two-tone rule: a short dark segment, then a light one. */
export const sectionHeading = style({
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.lg,
  fontWeight: 500,
  lineHeight: 1.4,
  paddingBottom: vars.space.md,
  marginBottom: vars.space.lg,
  borderBottom: `2px solid ${vars.color.button}`,
  borderImage: `linear-gradient(90deg, ${vars.color.button} 0, ${vars.color.button} 60px, #a7a9b2 60px, #a7a9b2 100%) 1`,
})

/** Centered heading with three pastel dots above it. */
export const sectionHeadingCentered = style({
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.xl,
  fontWeight: 500,
  lineHeight: 1.3,
  letterSpacing: "0.08em",
  textAlign: "center",
  marginBottom: vars.space.lg,
  "::before": {
    content: '""',
    display: "block",
    width: "8px",
    height: "8px",
    margin: `0 auto ${vars.space.md}`,
    borderRadius: "50%",
    background: vars.color.button,
    boxShadow: `-16px 0 0 ${vars.color.accentSoft}, 16px 0 0 ${vars.color.lavender}`,
  },
})

/** Gray pill link with a circled arrow, used for "see more" links. */
export const pillButton = style({
  position: "relative",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "fit-content",
  minWidth: "16rem",
  marginInline: "auto",
  padding: "0.9em 3rem",
  border: `1px solid ${vars.color.button}`,
  borderRadius: vars.radius.pill,
  background: vars.color.button,
  color: vars.color.surface,
  fontSize: vars.fontSize.sm,
  lineHeight: 1.2,
  textDecoration: "none",
  transition: "background .3s, color .3s",
  ":hover": {
    background: vars.color.surface,
    color: vars.color.button,
  },
  /* Circle */
  "::before": {
    content: '""',
    position: "absolute",
    right: "18px",
    top: "50%",
    width: "16px",
    height: "16px",
    transform: "translateY(-50%)",
    border: "1px solid currentColor",
    borderRadius: "50%",
  },
  /* Chevron inside the circle */
  "::after": {
    content: '""',
    position: "absolute",
    right: "24px",
    top: "50%",
    width: "5px",
    height: "5px",
    borderTop: "1px solid currentColor",
    borderRight: "1px solid currentColor",
    transform: "translateY(-50%) rotate(45deg)",
  },
})

export const sectionBody = style({
  minWidth: 0,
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
