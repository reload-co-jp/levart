import { createVanillaExtractPlugin } from "@vanilla-extract/next-plugin"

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

export default withVanillaExtract(nextConfig)
