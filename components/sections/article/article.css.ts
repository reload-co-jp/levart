import { globalStyle, style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

export const disclosure = style({
  display: "inline-block",
  marginTop: vars.space.md,
  padding: `${vars.space.xs} ${vars.space.sm}`,
  border: `1px solid ${vars.color.inkMuted}`,
  borderRadius: vars.radius.pill,
  fontSize: vars.fontSize.xs,
})

export const body = style({
  maxWidth: `calc(${vars.layout.readingWidth} + 5rem)`,
  marginInline: "auto",
  marginBlock: vars.space.lg,
  padding: `${vars.space.lg} clamp(1.25rem, 5vw, 2.5rem)`,
  background: vars.color.surface,
  borderRadius: vars.radius.lg,
  fontSize: "1.0625rem",
  lineHeight: 2,
})

globalStyle(`${body} > * + *`, { marginTop: vars.space.md })
globalStyle(`${body} > :first-child`, { marginTop: 0 })
globalStyle(`${body} h2`, {
  marginTop: vars.space.xl,
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.xl,
  fontWeight: 500,
  lineHeight: 1.5,
})
globalStyle(`${body} h3`, {
  marginTop: vars.space.lg,
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.lg,
  fontWeight: 500,
})
globalStyle(`${body} blockquote`, {
  paddingLeft: vars.space.md,
  borderLeft: `3px solid ${vars.color.accentSoft}`,
  color: vars.color.inkMuted,
})
globalStyle(`${body} ul, ${body} ol`, { paddingLeft: "1.5em" })

export const meta = style({
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
})
