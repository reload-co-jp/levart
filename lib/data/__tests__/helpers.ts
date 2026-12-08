import path from "node:path"
import { loadDataset } from "../load"
import type { Dataset } from "../dataset"

/** Fictional test data. Never used by application code. */
export const FIXTURE_LOCATION = {
  dataDir: path.join(process.cwd(), "fixtures", "data"),
  articlesDir: path.join(process.cwd(), "fixtures", "articles"),
}

/** A fresh deep copy so tests can mutate it freely. */
export const loadFixtures = (): Dataset =>
  structuredClone(loadDataset(FIXTURE_LOCATION))

/** Fixed "now" for tests: 2026-12-01 noon JST. */
export const NOW = new Date("2026-12-01T03:00:00Z")
