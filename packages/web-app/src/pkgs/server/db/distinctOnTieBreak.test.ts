import { readFileSync } from "fs"
import path from "path"
import { fileURLToPath } from "url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")

// Files whose queries feed the December 2026 market report.
const files = [
  "db/ListingRepository.ts",
  "components/charts/PriceHistoryChart.tsx",
  "components/charts/DollarsPerFpsChart.tsx",
  "components/charts/DollarsPerFps4kChart.tsx",
  "components/charts/DollarsPerTflopChart.tsx",
  "components/charts/DollarsPerInt8TopChart.tsx",
  "components/charts/ScalperPremiumChart.tsx",
]

function distinctOnOrderBys(source: string): string[] {
  const found: string[] = []
  const re = /SELECT DISTINCT ON \(/g
  let m: RegExpExecArray | null
  while ((m = re.exec(source))) {
    const rest = source.slice(m.index)
    const order = /ORDER BY ([^\n]*)/.exec(rest)
    if (order) found.push(order[1])
  }
  return found
}

describe("DISTINCT ON queries pick a deterministic row", () => {
  it.each(files)("%s ends every DISTINCT ON ORDER BY with gpuName, id", (f) => {
    const orderBys = distinctOnOrderBys(
      readFileSync(path.join(root, f), "utf8"),
    )
    expect(orderBys.length).toBeGreaterThan(0)
    for (const clause of orderBys) {
      expect(clause.trim()).toMatch(/l\."gpuName",\s*l\."id"(\s+ASC)?$/)
    }
  })
})
