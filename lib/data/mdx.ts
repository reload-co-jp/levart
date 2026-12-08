import { compile } from "@mdx-js/mdx"
import type { Article } from "./schema"

/** Compiles every article body so MDX syntax errors fail validation. */
export const checkArticleBodies = async (articles: Article[]) => {
  const issues: string[] = []
  for (const article of articles) {
    try {
      await compile(article.body)
    } catch (e) {
      issues.push(
        `[articles] ${article.filePath}: MDX を解釈できません (${(e as Error).message})`
      )
    }
  }
  return issues
}
