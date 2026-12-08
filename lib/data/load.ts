import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { z } from "zod"
import type { Dataset } from "./dataset"
import {
  areaSchema,
  articleFrontmatterSchema,
  aspectTagSchema,
  genreSchema,
  imageSchema,
  reviewEvidenceSchema,
  routeSchema,
  sourceSchema,
  spotFactSchema,
  spotSchema,
  themeSchema,
  type Article,
} from "./schema"

type JsonKey = Exclude<keyof Dataset, "articles">

/** One JSON file per entity. Every file must exist (an empty array is fine). */
export const DATA_FILES: {
  [K in JsonKey]: { file: string; schema: z.ZodType }
} = {
  areas: { file: "areas.json", schema: areaSchema },
  genres: { file: "genres.json", schema: genreSchema },
  themes: { file: "themes.json", schema: themeSchema },
  aspectTags: { file: "aspect-tags.json", schema: aspectTagSchema },
  spots: { file: "spots.json", schema: spotSchema },
  spotFacts: { file: "spot-facts.json", schema: spotFactSchema },
  sources: { file: "sources.json", schema: sourceSchema },
  reviewEvidence: {
    file: "review-evidence.json",
    schema: reviewEvidenceSchema,
  },
  images: { file: "images.json", schema: imageSchema },
  routes: { file: "routes.json", schema: routeSchema },
}

export class DataLoadError extends Error {
  constructor(readonly issues: string[]) {
    super(
      `データの読み込みに失敗しました:\n${issues.map((i) => `- ${i}`).join("\n")}`
    )
    this.name = "DataLoadError"
  }
}

export type DatasetLocation = {
  /** Directory holding the entity JSON files. */
  dataDir: string
  /** Directory holding article MDX files. May be missing (no articles). */
  articlesDir: string
}

const formatZodIssues = (where: string, error: z.ZodError) =>
  error.issues.map(
    (issue) =>
      `${where}${issue.path.length ? ` > ${issue.path.join(".")}` : ""}: ${issue.message}`
  )

const loadJsonFile = (
  dataDir: string,
  key: JsonKey,
  issues: string[]
): unknown[] => {
  const { file, schema } = DATA_FILES[key]
  const filePath = path.join(dataDir, file)
  if (!fs.existsSync(filePath)) {
    issues.push(`${file}: ファイルがありません（データがない場合は [] を置く）`)
    return []
  }
  let raw: unknown
  try {
    raw = JSON.parse(fs.readFileSync(filePath, "utf8"))
  } catch (e) {
    issues.push(`${file}: JSON として読み込めません (${(e as Error).message})`)
    return []
  }
  const result = z.array(schema).safeParse(raw)
  if (!result.success) {
    issues.push(...formatZodIssues(file, result.error))
    return []
  }
  return result.data
}

const loadArticles = (articlesDir: string, issues: string[]): Article[] => {
  if (!fs.existsSync(articlesDir)) return []
  const files = fs
    .readdirSync(articlesDir)
    .filter((f) => f.endsWith(".mdx"))
    .sort()
  const articles: Article[] = []
  for (const file of files) {
    const filePath = path.join(articlesDir, file)
    let parsed: matter.GrayMatterFile<string>
    try {
      // Pass an options object so gray-matter does not return a cached result.
      parsed = matter(fs.readFileSync(filePath, "utf8"), {})
    } catch (e) {
      issues.push(
        `${file}: Frontmatter を読み込めません (${(e as Error).message})`
      )
      continue
    }
    const result = articleFrontmatterSchema.safeParse(
      normalizeDates(parsed.data)
    )
    if (!result.success) {
      issues.push(...formatZodIssues(file, result.error))
      continue
    }
    articles.push({ ...result.data, body: parsed.content, filePath: file })
  }
  return articles
}

const toIsoString = (d: Date) => {
  const iso = d.toISOString()
  return iso.endsWith("T00:00:00.000Z") ? iso.slice(0, 10) : iso
}

/** YAML turns unquoted dates into Date objects; keep them as ISO strings. */
const normalizeDates = (data: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(data).map(([k, v]) => [
      k,
      v instanceof Date ? toIsoString(v) : v,
    ])
  )

/**
 * Reads and schema-validates a dataset. Throws DataLoadError listing every
 * problem found. Cross-reference checks live in validate.ts.
 */
export const loadDataset = ({
  dataDir,
  articlesDir,
}: DatasetLocation): Dataset => {
  const issues: string[] = []
  const dataset = {
    ...(Object.fromEntries(
      (Object.keys(DATA_FILES) as JsonKey[]).map((key) => [
        key,
        loadJsonFile(dataDir, key, issues),
      ])
    ) as Omit<Dataset, "articles">),
    articles: loadArticles(articlesDir, issues),
  }
  if (issues.length > 0) throw new DataLoadError(issues)
  return dataset
}
