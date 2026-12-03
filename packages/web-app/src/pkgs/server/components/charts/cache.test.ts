/**
 * The market report pages render per request (`force-dynamic`), because the
 * database is not reachable during the Docker image build. Each chart's query
 * is cached for 24 h instead, so only the first request for a report pays for
 * the queries (issue #161).
 */
import { prismaSingleton } from "@/pkgs/server/db/db"
import { chartConfigFetchers } from "./index"

jest.mock("@/pkgs/server/db/db", () => ({
  prismaSingleton: { $queryRaw: jest.fn() },
}))

// A stand-in for Next's data cache: memoizes on the key parts plus the
// arguments, as unstable_cache does, and records the options it was given.
const cacheOptions: { revalidate?: number | false }[] = []
jest.mock("next/cache", () => ({
  unstable_cache: (
    fn: (...args: unknown[]) => Promise<unknown>,
    keyParts: string[] = [],
    options: { revalidate?: number | false } = {},
  ) => {
    cacheOptions.push(options)
    const store = new Map<string, Promise<unknown>>()
    return (...args: unknown[]) => {
      const key = JSON.stringify([keyParts, args])
      if (!store.has(key)) store.set(key, fn(...args))
      return store.get(key)
    }
  },
}))

const queryRaw = prismaSingleton.$queryRaw as unknown as jest.Mock

const ONE_DAY_SECONDS = 86_400

describe("market report chart data cache", () => {
  beforeEach(() => {
    queryRaw.mockReset()
    queryRaw.mockResolvedValue([])
  })

  it("caches every chart's query for 24 hours", () => {
    expect(cacheOptions.length).toBeGreaterThanOrEqual(
      Object.keys(chartConfigFetchers).length,
    )
    for (const options of cacheOptions) {
      expect(options.revalidate).toBe(ONE_DAY_SECONDS)
    }
  })

  it.each(Object.keys(chartConfigFetchers))(
    "%s queries the database once for repeated requests of a report",
    async (name) => {
      const fetchConfig = chartConfigFetchers[name]
      const dateRange = { from: "2026-11", to: "2026-11" }

      await fetchConfig(dateRange)
      await fetchConfig(dateRange)

      expect(queryRaw).toHaveBeenCalledTimes(1)
    },
  )

  it("keys the cache on the report's date range", async () => {
    const fetchConfig = chartConfigFetchers.DollarsPerFpsChart

    await fetchConfig({ from: "2026-09", to: "2026-09" })
    await fetchConfig({ from: "2026-10", to: "2026-10" })

    expect(queryRaw).toHaveBeenCalledTimes(2)
  })
})
