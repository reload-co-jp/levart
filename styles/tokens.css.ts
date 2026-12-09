import { createGlobalTheme } from "@vanilla-extract/css"

/** Design tokens as CSS variables. */
export const vars = createGlobalTheme(":root", {
  color: {
    /** Page background: light gray, with white panels laid on top. */
    paper: "#f4f4f4",
    surface: "#ffffff",
    ink: "#333333",
    inkMuted: "#646774",
    rule: "#cccccc",
    /** Teal used for hover and focus. */
    accent: "#32979e",
    accentInk: "#ffffff",
    /** Soft pastel tints for secondary buttons and highlights. */
    accentSoft: "#aedce0",
    lavender: "#e3c6e5",
    /** Neutral gray for pill buttons and tag outlines. */
    button: "#7c7c7c",
    link: "#53619e",
  },
  font: {
    /**
     * Rounded "Kiwi Maru" (loaded with next/font in app/layout.tsx as
     * `--font-kiwi-maru`) for all text, with OS fonts as fallback.
     */
    rounded:
      'var(--font-kiwi-maru), "Hiragino Maru Gothic ProN", "Hiragino Sans", "Noto Sans JP", "Yu Gothic", YuGothic, Meiryo, sans-serif',
    /**
     * OS fonts. `system-ui` is avoided: on some locales it renders kanji
     * with non-Japanese glyph shapes.
     */
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", "Yu Gothic", YuGothic, Meiryo, sans-serif',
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
  radius: {
    /** Panels and image frames. */
    lg: "24px",
    md: "12px",
    pill: "999px",
  },
  shadow: {
    soft: "0 2px 12px rgba(0, 0, 0, 0.06)",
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
