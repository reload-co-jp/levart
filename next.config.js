import { createVanillaExtractPlugin } from "@vanilla-extract/next-plugin"
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js"

const withVanillaExtract = createVanillaExtractPlugin({
  // Next.js 16 builds with Turbopack by default.
  unstable_turbopack: { mode: "auto" },
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Do not let `next dev` write AGENTS.md into the repository.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
}

export default (phase) =>
  withVanillaExtract({
    ...nextConfig,
    // `*.dev.ts` routes (preview editing) exist only on the dev server.
    ...(phase === PHASE_DEVELOPMENT_SERVER && {
      pageExtensions: ["dev.ts", "tsx", "ts", "jsx", "js"],
    }),
  })
