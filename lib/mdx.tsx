import { evaluate } from "@mdx-js/mdx"
import type { ComponentProps } from "react"
import * as runtime from "react/jsx-runtime"

/**
 * Components available inside article MDX. Keep this minimal: plain
 * Markdown is the default.
 */
export const mdxComponents: NonNullable<
  ComponentProps<Awaited<ReturnType<typeof evaluate>>["default"]>["components"]
> = {}

/** Renders an article body at build time (static export). */
export const renderMdx = async (body: string) => {
  const { default: Content } = await evaluate(body, { ...runtime })
  return <Content components={mdxComponents} />
}
