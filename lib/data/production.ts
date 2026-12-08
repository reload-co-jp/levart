import path from "node:path"
import { type Dataset } from "./dataset"
import { DataLoadError, type DatasetLocation, loadDataset } from "./load"
import { createPublicDataset, type PublicDataset } from "./public-dataset"
import { formatIssue, validateDataset } from "./validate"

/**
 * The only dataset the site reads. fixtures/ is never referenced from
 * application code.
 */
export const PRODUCTION_LOCATION: DatasetLocation = {
  dataDir: path.join(process.cwd(), "data"),
  articlesDir: path.join(process.cwd(), "content", "articles"),
}

let cached: Dataset | undefined

/** Loads and validates production data; throws (failing the build) on errors. */
export const getProductionDataset = (): Dataset => {
  if (cached) return cached
  const dataset = loadDataset(PRODUCTION_LOCATION)
  const { errors } = validateDataset(dataset, { production: true })
  if (errors.length > 0) throw new DataLoadError(errors.map(formatIssue))
  cached = dataset
  return dataset
}

let cachedPublic: PublicDataset | undefined

/** Public view of production data, evaluated once per build. */
export const getPublicDataset = (now: Date = new Date()): PublicDataset => {
  cachedPublic ??= createPublicDataset(getProductionDataset(), now)
  return cachedPublic
}
