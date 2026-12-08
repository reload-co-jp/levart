import type { MetadataRoute } from "next"
import { buildSitemap } from "@/lib/sitemap"
import { getPublicDataset } from "@/lib/data/production"

export const dynamic = "force-static"

const sitemap = (): MetadataRoute.Sitemap => buildSitemap(getPublicDataset())

export default sitemap
