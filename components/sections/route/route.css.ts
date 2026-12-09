import { style } from "@vanilla-extract/css"
import { vars } from "@/styles/tokens.css"

export const stops = style({
  listStyle: "none",
  padding: 0,
})

export const stop = style({
  position: "relative",
  paddingLeft: "2.5rem",
  paddingBottom: vars.space.lg,
  borderLeft: `1px dashed ${vars.color.rule}`,
  marginLeft: "1rem",
  selectors: {
    "&:last-child": { borderLeftColor: "transparent", paddingBottom: 0 },
  },
})

export const number = style({
  position: "absolute",
  left: "-1rem",
  top: 0,
  width: "2rem",
  height: "2rem",
  borderRadius: "50%",
  background: vars.color.accentSoft,
  color: vars.color.ink,
  display: "grid",
  placeItems: "center",
  fontSize: vars.fontSize.sm,
})

export const leg = style({
  marginTop: vars.space.sm,
  color: vars.color.inkMuted,
  fontSize: vars.fontSize.sm,
})
