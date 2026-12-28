/**
 * `output: "export"` refuses a dynamic route whose generateStaticParams()
 * returns nothing. While a collection is empty we emit one placeholder slug
 * that renders the not-found page (noindex, never linked, not in sitemaps).
 */
export const PLACEHOLDER_SLUG = "_"

export const staticSlugParams = (slugs: string[]): { slug: string }[] =>
  (slugs.length > 0 ? slugs : [PLACEHOLDER_SLUG]).map((slug) => ({ slug }))

export const paths = {
  home: () => "/",
  spots: () => "/spots/",
  spot: (slug: string) => `/spots/${slug}/`,
  areas: () => "/areas/",
  area: (slug: string) => `/areas/${slug}/`,
  genre: (slug: string) => `/genres/${slug}/`,
  themes: () => "/themes/",
  theme: (slug: string) => `/themes/${slug}/`,
  articles: () => "/articles/",
  article: (slug: string) => `/articles/${slug}/`,
  routes: () => "/routes/",
  route: (slug: string) => `/routes/${slug}/`,
  reviews: () => "/reviews/",
  stats: () => "/stats/",
  about: () => "/about/",
  privacy: () => "/privacy/",
}
