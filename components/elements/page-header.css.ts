import { style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

export const header = style({
  paddingBlock: `${vars.space.xl} ${vars.space.lg}`,
  textAlign: "center",
})

export const kicker = style({
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
  marginBottom: vars.space.sm,
})

export const heading = style({
  fontFamily: vars.font.rounded,
  fontSize: vars.fontSize.xl,
  fontWeight: 500,
  lineHeight: 1.4,
  letterSpacing: "0.06em",
})

export const lead = style({
  marginTop: vars.space.md,
  maxWidth: vars.layout.readingWidth,
  marginInline: "auto",
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
  textAlign: "left",
})
