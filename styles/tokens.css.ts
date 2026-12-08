import { createGlobalTheme } from "@vanilla-extract/css"

/** Design tokens as CSS variables. */
export const vars = createGlobalTheme(":root", {
  color: {
    paper: "#f6f3ec",
    surface: "#fffdf8",
    ink: "#1d1b18",
    inkMuted: "#5c574f",
    rule: "#d8d1c3",
    accent: "#b5432a",
    accentInk: "#ffffff",
  },
  font: {
    serif:
      '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif JP", serif',
    sans: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", YuGothic, "Noto Sans JP", system-ui, sans-serif',
    latin: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
  },
  fontSize: {
    xs: "0.75rem",
    sm: "0.875rem",
    md: "1rem",
    lg: "1.25rem",
    xl: "clamp(1.5rem, 1.2rem + 1.2vw, 2rem)",
    display: "clamp(2rem, 1.4rem + 3vw, 3.5rem)",
  },
  space: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "2rem",
    xl: "4rem",
  },
  layout: {
    contentWidth: "72rem",
    readingWidth: "40rem",
    gutter: "clamp(1rem, 4vw, 2.5rem)",
  },
})

/** Use in `@media` keys: `{ "@media": { [media.md]: {...} } }`. */
export const media = {
  md: "screen and (min-width: 48em)",
  lg: "screen and (min-width: 64em)",
}
