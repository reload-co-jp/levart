import { globalStyle } from "@vanilla-extract/css"
import { vars } from "./tokens.css"

globalStyle("*, *::before, *::after", {
  boxSizing: "border-box",
  margin: 0,
})

globalStyle("html", {
  colorScheme: "light",
  WebkitTextSizeAdjust: "100%",
})

globalStyle("body", {
  background: vars.color.paper,
  color: vars.color.ink,
  fontFamily: vars.font.sans,
  fontSize: vars.fontSize.md,
  lineHeight: 1.8,
  textRendering: "optimizeLegibility",
  WebkitFontSmoothing: "antialiased",
  overflowWrap: "anywhere",
  minHeight: "100dvh",
  display: "flex",
  flexDirection: "column",
})

/* Section anchors stop below the sticky header. */
globalStyle("[id]", {
  scrollMarginTop: "6rem",
})

globalStyle("img", {
  display: "block",
  maxWidth: "100%",
  height: "auto",
})

globalStyle("a", {
  color: "inherit",
  textUnderlineOffset: "0.2em",
  transition: "color .3s",
})

globalStyle("a:hover", {
  color: vars.color.accent,
})

globalStyle("::selection", {
  backgroundColor: "#2d6191",
  color: "#fff",
})

globalStyle(":focus-visible", {
  outline: `2px solid ${vars.color.accent}`,
  outlineOffset: "2px",
})
