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
  border: `1px solid ${vars.color.button}`,
  borderRadius: vars.radius.pill,
  transition: "background .3s, color .3s, border-color .3s",
  background: vars.color.surface,
  color: vars.color.ink,
  cursor: "pointer",
  selectors: {
    '&[aria-pressed="true"]': {
      background: vars.color.button,
      borderColor: vars.color.button,
      color: vars.color.surface,
    },
    '&[aria-pressed="false"]:hover': {
      background: vars.color.accentSoft,
      borderColor: vars.color.accentSoft,
    },
  },
})

export const empty = style({
  color: vars.color.inkMuted,
})
