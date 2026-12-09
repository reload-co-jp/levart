import { globalStyle, style } from "@vanilla-extract/css"
import { media, vars } from "@/styles/tokens.css"

export const header = style({
  paddingBlock: `${vars.space.xl} ${vars.space.lg}`,
})

export const breadcrumb = style({
  display: "flex",
  flexWrap: "wrap",
  gap: vars.space.sm,
  listStyle: "none",
  padding: 0,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
})

globalStyle(`${breadcrumb} > li + li::before`, {
  content: '"/"',
  marginRight: vars.space.sm,
})

export const name = style({
  marginTop: vars.space.sm,
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.display,
  fontWeight: 500,
  lineHeight: 1.3,
})

export const alternateNames = style({
  marginTop: vars.space.xs,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
})

export const summary = style({
  marginTop: vars.space.md,
  maxWidth: vars.layout.readingWidth,
  fontSize: vars.fontSize.lg,
  lineHeight: 1.9,
})

export const tags = style({
  display: "flex",
  flexWrap: "wrap",
  gap: vars.space.sm,
  marginTop: vars.space.md,
  padding: 0,
  listStyle: "none",
  fontSize: vars.fontSize.xs,
})

export const tag = style({
  border: `1px solid ${vars.color.button}`,
  borderRadius: vars.radius.pill,
  padding: `2px ${vars.space.sm}`,
  background: vars.color.surface,
})

export const figure = style({
  marginBottom: vars.space.lg,
})

export const image = style({
  width: "100%",
  aspectRatio: "3 / 2",
  objectFit: "cover",
  borderRadius: vars.radius.lg,
  border: `1px solid ${vars.color.rule}`,
  "@media": {
    [media.lg]: { aspectRatio: "21 / 9" },
  },
})

export const caption = style({
  marginTop: vars.space.xs,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
})

export const evidenceList = style({
  listStyle: "none",
  padding: 0,
  display: "grid",
  gap: vars.space.lg,
  marginTop: vars.space.md,
})

export const evidence = style({
  paddingLeft: vars.space.md,
  borderLeft: `3px solid ${vars.color.accentSoft}`,
})

export const evidenceMeta = style({
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
  letterSpacing: "0.02em",
})

export const evidenceSummary = style({
  marginTop: vars.space.xs,
})

export const detailList = style({
  marginTop: vars.space.sm,
  fontSize: vars.fontSize.sm,
  display: "grid",
  gridTemplateColumns: "auto 1fr",
  gap: `${vars.space.xs} ${vars.space.md}`,
})

export const detailTerm = style({
  color: vars.color.inkMuted,
  whiteSpace: "nowrap",
})

export const detailValue = style({
  margin: 0,
})

export const sourceLine = style({
  marginTop: vars.space.sm,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
})

export const factList = style({
  display: "grid",
  gridTemplateColumns: "minmax(5em, auto) 1fr",
  gap: `${vars.space.sm} ${vars.space.md}`,
})

export const factValue = style({
  margin: 0,
})

export const recheck = style({
  display: "inline-block",
  marginRight: vars.space.sm,
  padding: `0 ${vars.space.xs}`,
  border: `1px solid ${vars.color.accent}`,
  borderRadius: vars.radius.pill,
  color: vars.color.accent,
  fontSize: vars.fontSize.xs,
})

export const factSource = style({
  display: "block",
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
})

export const sourceList = style({
  paddingLeft: "1.2em",
  fontSize: vars.fontSize.sm,
  display: "grid",
  gap: vars.space.sm,
})

export const stack = style({
  display: "grid",
  gap: vars.space.md,
})

/** Groups a dt/dd pair without affecting the grid layout. */
export const row = style({ display: "contents" })

export const prose = style({
  display: "grid",
  gap: vars.space.md,
})
