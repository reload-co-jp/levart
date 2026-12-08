import { style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

export const panel = style({
  display: "grid",
  gap: vars.space.md,
  marginBottom: vars.space.lg,
})

export const group = style({
  border: "none",
  padding: 0,
})

export const legend = style({
  marginBottom: vars.space.xs,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.xs,
})

export const options = style({
  display: "flex",
  flexWrap: "wrap",
  gap: vars.space.sm,
})

export const option = style({
  font: "inherit",
  fontSize: vars.fontSize.sm,
  padding: `${vars.space.xs} ${vars.space.md}`,
  border: `1px solid ${vars.color.rule}`,
  borderRadius: "999px",
  background: vars.color.surface,
  color: vars.color.ink,
  cursor: "pointer",
  selectors: {
    '&[aria-pressed="true"]': {
      background: vars.color.ink,
      borderColor: vars.color.ink,
      color: vars.color.surface,
    },
  },
})

export const empty = style({
  color: vars.color.inkMuted,
})
