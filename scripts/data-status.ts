/**
 * Prints the editorial status of production data: counts by status and
 * records that need attention. Report only; never changes data.
 *
 *   pnpm data:status
 */
import { DataLoadError, loadDataset } from "../lib/data/load"
import { PRODUCTION_LOCATION } from "../lib/data/production"
import { buildDataStatus } from "../lib/data/status"

try {
  const dataset = loadDataset(PRODUCTION_LOCATION)
  const { counts, todos } = buildDataStatus(dataset, new Date())

  console.log("■ 件数")
  for (const c of counts) {
    const detail = Object.entries(c.byStatus)
      .map(([status, n]) => `${status} ${n}`)
      .join(", ")
    console.log(`  ${c.entity}: ${c.total}${detail ? `（${detail}）` : ""}`)
  }

  for (const group of todos) {
    console.log(`\n■ ${group.title}: ${group.items.length} 件`)
    for (const item of group.items) {
      console.log(`  - ${item.id} ${item.label}: ${item.message}`)
    }
  }
} catch (e) {
  if (e instanceof DataLoadError) {
    console.error(e.message)
    process.exit(1)
  }
  throw e
}
