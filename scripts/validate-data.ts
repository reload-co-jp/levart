/**
 * Validates production data (data/ and content/articles/).
 * Exits with code 1 on any error. Run by `pnpm build` before `next build`.
 */
import { checkArticleBodies } from "../lib/data/mdx"
import { DataLoadError, loadDataset } from "../lib/data/load"
import { localImageExists, readLocalImageSize } from "../lib/data/local-image"
import { PRODUCTION_LOCATION } from "../lib/data/production"
import { formatIssue, validateDataset } from "../lib/data/validate"

const main = async () => {
  let dataset
  try {
    dataset = loadDataset(PRODUCTION_LOCATION)
  } catch (e) {
    if (e instanceof DataLoadError) {
      console.error(e.message)
      process.exit(1)
    }
    throw e
  }

  const { errors, warnings } = validateDataset(dataset, {
    production: true,
    localImageExists: (publicPath) => localImageExists(publicPath),
    localImageSize: (publicPath) => readLocalImageSize(publicPath),
  })
  const mdxErrors = await checkArticleBodies(dataset.articles)

  for (const w of warnings) console.warn(`警告 ${formatIssue(w)}`)
  for (const e of errors) console.error(`エラー ${formatIssue(e)}`)
  for (const e of mdxErrors) console.error(`エラー ${e}`)

  const counts = Object.entries(dataset)
    .map(([key, items]) => `${key}: ${items.length}`)
    .join(", ")
  console.log(`データ件数 — ${counts}`)

  if (errors.length + mdxErrors.length > 0) {
    console.error(
      `データ検証に失敗しました（エラー ${errors.length + mdxErrors.length} 件）`
    )
    process.exit(1)
  }
  console.log(`データ検証 OK（警告 ${warnings.length} 件）`)
}

main()
