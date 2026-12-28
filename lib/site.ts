export const SITE_NAME = "levart"
export const SITE_TAGLINE = "外からの視点で新しい旅と価値観を「再」発見する。"
export const SITE_SUBCOPY = "世界が見つけた、日本のまだ知らない魅力。"
export const SITE_DESCRIPTION =
  "海外メディアや旅行者の体験、地域の歴史・文化・自然など複数の視点から、日本の場所や旅の価値を捉え直す国内旅行メディア。"

/** Operating company, as published on its own site. */
export const OPERATOR = {
  name: "株式会社リロード",
  nameEn: "Reload, Inc.",
  representative: "山本翔平",
  address: "〒101-0046 東京都千代田区神田佐久間町3-37-1 山茂登ビル 3F",
  /** The company page; it also holds the contact form. */
  url: "https://reload.co.jp/",
} as const

/** Home page title: says what the site is, not only its name. */
export const SITE_TITLE = `国内旅行・観光スポットを海外の視点から再発見 | ${SITE_NAME}`

export const PRODUCTION_SITE_URL = "https://levart.reload.co.jp"
const DEVELOPMENT_SITE_URL = "http://localhost:3000"

/**
 * Absolute site origin for canonical URLs, OGP, sitemap and structured data.
 * `NEXT_PUBLIC_SITE_URL` overrides; otherwise production builds use the
 * production domain and everything else uses localhost.
 */
export const getSiteUrl = (
  env: { NEXT_PUBLIC_SITE_URL?: string; NODE_ENV?: string } = process.env
): string => {
  const url =
    env.NEXT_PUBLIC_SITE_URL ||
    (env.NODE_ENV === "production" ? PRODUCTION_SITE_URL : DEVELOPMENT_SITE_URL)
  return url.replace(/\/+$/, "")
}

/** Absolute URL for a site path such as `/spots/foo/`. */
export const absoluteUrl = (pathname: string, siteUrl: string = getSiteUrl()) =>
  new URL(pathname, `${siteUrl}/`).toString()
