import { defineConfig, type Plugin } from "vitest/config"
import react from "@vitejs/plugin-react"
import path from "node:path"

/**
 * Lets tests import vanilla-extract `*.css.ts` files: styles are generated at
 * runtime inside jsdom instead of at build time. Test-only.
 */
const vanillaExtractTestRuntime = (): Plugin => ({
  name: "vanilla-extract-test-runtime",
  enforce: "pre",
  transform(code, id) {
    if (!/\.css\.ts$/.test(id)) return null
    return [
      `import { setFileScope, endFileScope } from "@vanilla-extract/css/fileScope"`,
      `setFileScope(${JSON.stringify(path.relative(import.meta.dirname, id))}, "levart")`,
      code,
      `endFileScope()`,
    ].join("\n")
  },
})

export default defineConfig({
  plugins: [vanillaExtractTestRuntime(), react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "."),
    },
  },
})
