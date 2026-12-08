import { style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

export const header = style({
  paddingBlock: `${vars.space.xl} ${vars.space.lg}`,
})

export const kicker = style({
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
  marginBottom: vars.space.sm,
})

export const heading = style({
  fontFamily: vars.font.serif,
  fontSize: vars.fontSize.display,
  fontWeight: 600,
  lineHeight: 1.3,
})

export const lead = style({
  marginTop: vars.space.md,
  maxWidth: vars.layout.readingWidth,
  color: vars.color.inkMuted,
})
