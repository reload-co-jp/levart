import type { Metadata } from "next"
import { Kiwi_Maru } from "next/font/google"
import Link from "next/link"
import Script from "next/script"
import {
  Footer,
  Header,
  Main,
  Title,
  navClass,
  taglineClass,
  titleLinkClass,
} from "@/components/elements/layout"
import { PreviewBanner } from "@/components/elements/preview-badge"
import { SiteLinks } from "@/components/sections/navigation/site-links"
import { getPublicDataset } from "@/lib/data/production"
import { genresWithContent, themesWithContent } from "@/lib/data/public-dataset"
import { topLevelAreas } from "@/lib/data/views"
import { isPreviewMode } from "@/lib/data/preview"
import { paths } from "@/lib/routing"
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_TITLE,
  getSiteUrl,
} from "@/lib/site"
import "@/styles/global.css"

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  // Allow large image previews in search results and Discover.
  robots: { index: true, follow: true, "max-image-preview": "large" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "ja_JP",
    url: "/",
  },
}

/** Rounded Japanese typeface for headings; exposed as `--font-kiwi-maru` for tokens. */
const kiwiMaru = Kiwi_Maru({
  weight: "500",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-kiwi-maru",
  preload: false,
})

const GA_ID = "G-3ETCZEQKVB"
const ADSENSE_CLIENT = "ca-pub-6542845006087970"

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  const pub = getPublicDataset()
  // Listing pages without content are kept out of the menu.
  const hasThemes = themesWithContent(pub).length > 0
  const hasRoutes = pub.routes.length > 0
  return (
    <html lang="ja" className={kiwiMaru.variable}>
      <body>
        {isPreviewMode() && <PreviewBanner />}
        <Header>
          <Title>
            <Link href="/" className={titleLinkClass}>
              {SITE_NAME}
            </Link>
          </Title>
          <p className={taglineClass}>{SITE_TAGLINE}</p>
          <nav aria-label="サイト内" className={navClass}>
            <Link href={paths.areas()}>地域</Link>
            <Link href={paths.spots()}>スポット</Link>
            <Link href={paths.articles()}>記事</Link>
            {hasThemes && <Link href={paths.themes()}>特集</Link>}
            {hasRoutes && <Link href={paths.routes()}>ルート</Link>}
            <Link href={paths.about()}>levartについて</Link>
          </nav>
        </Header>
        <Main>{children}</Main>
        <Footer>
          <SiteLinks
            areas={topLevelAreas(pub)}
            genres={genresWithContent(pub)}
          />
          <p>&copy; {SITE_NAME}</p>
        </Footer>
        {!isPreviewMode() && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
            <Script
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
              strategy="afterInteractive"
              crossOrigin="anonymous"
            />
          </>
        )}
      </body>
    </html>
  )
}
export default RootLayout
