import { globalStyle, style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

const container = {
  width: "100%",
  maxWidth: vars.layout.contentWidth,
  marginInline: "auto",
  paddingInline: vars.layout.gutter,
}

/** White bar fixed to the top, as on regional tourism portals. */
export const header = style({
  position: "sticky",
  top: 0,
  zIndex: 5,
  borderBottom: `1px solid ${vars.color.rule}`,
  background: vars.color.surface,
})

export const headerInner = style({
  ...container,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: `${vars.space.xs} ${vars.space.md}`,
  paddingBlock: vars.space.sm,
  "@media": {
    [media.md]: { paddingBlock: vars.space.md },
  },
})

export const title = style({
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.xl,
  fontWeight: 500,
  letterSpacing: "0.06em",
  lineHeight: 1.2,
})

export const titleLink = style({
  textDecoration: "none",
})

/** Hidden on narrow screens, where the sticky header must stay low. */
export const tagline = style({
  display: "none",
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
  "@media": {
    [media.lg]: { display: "block" },
  },
})

export const main = style({
  flex: 1,
})

export const footer = style({
  marginTop: vars.space.xl,
  background: vars.color.surface,
  borderTop: `1px solid ${vars.color.rule}`,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
})

export const footerInner = style({
  ...container,
  display: "grid",
  gap: vars.space.lg,
  paddingBlock: vars.space.xl,
})

/** Text menu separated by thin vertical rules; one scrollable line. */
export const nav = style({
  width: "100%",
  fontSize: vars.fontSize.sm,
  display: "flex",
  overflowX: "auto",
  whiteSpace: "nowrap",
  scrollbarWidth: "none",
  "@media": {
    [media.md]: { width: "auto", marginLeft: "auto" },
  },
})

globalStyle(`${nav} > a`, {
  position: "relative",
  padding: `${vars.space.xs} 0.75rem`,
  color: vars.color.ink,
  textDecoration: "none",
})

globalStyle(`${nav} > a:hover`, { color: vars.color.accent })

globalStyle(`${nav} > a + a::before`, {
  content: '""',
  position: "absolute",
  left: 0,
  top: "50%",
  width: "1px",
  height: "1em",
  transform: "translateY(-50%)",
  background: vars.color.rule,
})

globalStyle(`${nav} > a:first-child`, {
  "@media": { "screen and (max-width: 47.99em)": { paddingLeft: 0 } },
})
