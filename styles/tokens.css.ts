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
    /**
     * OS fonts only (no web fonts). Latin glyphs come from the platform UI
     * font; Japanese falls through to Hiragino / Noto / Yu Gothic / Meiryo.
     * `system-ui` is avoided: on some locales it renders kanji with
     * non-Japanese glyph shapes.
     */
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", "Yu Gothic", YuGothic, Meiryo, sans-serif',
    serif:
      '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif JP", "Source Han Serif JP", "BIZ UDPMincho", serif',
    /** Latin display text (site name, section labels in English). */
    latin:
      '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Hiragino Mincho ProN", "Yu Mincho", serif',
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
