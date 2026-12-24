import {
  addOrRefreshListingsForGpu,
  excludeListingForDataQuality,
  getAvailabilityTrends,
  getLatestListingDate,
  getPriceStats,
  listingsByCostPerformanceBySlug,
  topNListingsByCostPerformance,
} from "./ListingRepository"
import { PrismaClientWithinTransaction } from "./db"

function mockPrisma(count: number) {
  return {
    listing: {
      updateMany: jest.fn().mockResolvedValue({ count }),
    },
  } as unknown as PrismaClientWithinTransaction
}

describe("excludeListingForDataQuality", () => {
  it("excludes all rows for the itemId regardless of archived status", async () => {
    const prisma = mockPrisma(2)

    const count = await excludeListingForDataQuality(
      "item-123",
      "backplate",
      prisma,
    )

    expect(prisma.listing.updateMany).toHaveBeenCalledWith({
      where: { itemId: "item-123" },
      data: { exclude: true, excludeReason: "backplate" },
    })
    expect(count).toBe(2)
  })

  it("returns 0 when no listing matches the itemId", async () => {
    const prisma = mockPrisma(0)

    const count = await excludeListingForDataQuality(
      "missing-item",
      "backplate",
      prisma,
    )

    expect(count).toBe(0)
  })
})

type Row = Record<string, unknown> & { id: string; archived: boolean }

function fakePrisma(initial: Row[]) {
  const rows = [...initial]
  const prisma = {
    listing: {
      findFirst: jest.fn(
        async ({ where }: { where: Record<string, unknown> }) =>
          rows.find((r) =>
            Object.entries(where).every(([k, v]) => r[k] === v),
          ) ?? null,
      ),
      update: jest.fn(
        async ({
          where,
          data,
        }: {
          where: { id: string }
          data: Record<string, unknown>
        }) => {
          const row = rows.find((r) => r.id === where.id)!
          Object.assign(row, data)
          return row
        },
      ),
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const row = { id: `row-${rows.length + 1}`, archived: false, ...data }
        rows.push(row as Row)
        return row
      }),
    },
  } as unknown as PrismaClientWithinTransaction
  return { prisma, rows }
}

function existingRow(overrides: Record<string, unknown> = {}): Row {
  return {
    id: "row-1",
    itemId: "item-1",
    source: "ebay",
    archived: false,
    version: 1,
    priceValue: "100.00",
    title: "RTX 4090",
    condition: "Used",
    exclude: false,
    excludeReason: null,
    ...overrides,
  }
}

function freshListing(priceValue: string) {
  return {
    itemId: "item-1",
    priceValue,
    title: "RTX 4090",
    condition: "Used",
  } as unknown as Parameters<typeof addOrRefreshListingsForGpu>[0][number]
}

describe("addOrRefreshListingsForGpu exclusion carry-over", () => {
  it("copies exclude and excludeReason onto a new version after a price change", async () => {
    const { prisma, rows } = fakePrisma([
      existingRow({ exclude: true, excludeReason: "backplate" }),
    ])

    await addOrRefreshListingsForGpu([freshListing("90.00")], "gpu", prisma)

    const archived = rows.find((r) => r.id === "row-1")!
    const created = rows.find((r) => r.id !== "row-1")!
    expect(archived.archived).toBe(true)
    expect(created.version).toBe(2)
    expect(created.exclude).toBe(true)
    expect(created.excludeReason).toBe("backplate")
  })

  it("leaves an unexcluded listing unexcluded on a new version", async () => {
    const { prisma, rows } = fakePrisma([existingRow()])

    await addOrRefreshListingsForGpu([freshListing("90.00")], "gpu", prisma)

    const created = rows.find((r) => r.id !== "row-1")!
    expect(created.version).toBe(2)
    expect(created.exclude ?? false).toBe(false)
    expect(created.excludeReason ?? null).toBeNull()
  })
})

describe("getPriceStats", () => {
  it.skip("should return a number", async () => {
    const result = await getPriceStats("nvidia-a100-pcie")
    console.log("result:", result)
    const props = ["avgPrice", "minPrice", "activeListingCount"]
    for (const prop of props) {
      expect(result).toHaveProperty(prop)
    }
    expect(result.avgPrice).toBeGreaterThan(0)
    expect(result.minPrice).toBeGreaterThan(0)
    expect(result.activeListingCount).toBeGreaterThan(0)
    expect(result.latestListingDate).toBeInstanceOf(Date)
  })
})

describe("topNListingsByCostPerformance", () => {
  it.skip("should return listings", async () => {
    const listings = await topNListingsByCostPerformance("fp32TFLOPS", 3)
    console.log("top n listings:", listings)
    expect(listings).toHaveLength(3)
  })
})

describe("getLatestListingDate", () => {
  it.skip("should return latest listing date", async () => {
    const result = await getLatestListingDate()
    console.log("latest listing date:", result)
    expect(result).toBeInstanceOf(Date)
  })
})

describe("getAvailabilityTrends", () => {
  // CI has no database, so this pins the query text. `date - date` is an
  // integer number of days, and Postgres rejects EXTRACT(EPOCH FROM <integer>)
  // with "function pg_catalog.extract(unknown, integer) does not exist".
  it("does not call EXTRACT on the integer day difference", async () => {
    const queryRaw = jest.fn().mockResolvedValue([])
    const prisma = {
      $queryRaw: queryRaw,
    } as unknown as PrismaClientWithinTransaction

    await getAvailabilityTrends("nvidia-rtx-4090", 3, prisma)

    const sql = (queryRaw.mock.calls[0][0] as readonly string[]).join("?")
    expect(sql).toContain("days_listed")
    expect(sql).not.toMatch(/extract\s*\(\s*epoch/i)
  })
})

describe("gpu mapping from raw rows", () => {
  const row = {
    itemId: "item-1",
    title: "RTX 4090",
    priceValue: "1500.00",
    priceCurrency: "USD",
    buyingOptions: ["FIXED_PRICE"],
    source: "ebay",
    cachedAt: new Date("2026-12-01T00:00:00Z"),
    name: "nvidia-rtx-4090",
    label: "RTX 4090",
    gpuArchitecture: "Ada",
    supportedHardwareOperations: ["FP32"],
    summary: "s",
    references: [],
    lastModified: new Date("2026-12-01T00:00:00Z"),
    fp32TFLOPS: 82.6,
    tensorCoreCount: 512,
    fp16TFLOPS: 82.6,
    int8TOPS: 660,
    memoryCapacityGB: 24,
    memoryBandwidthGBs: 1008,
    metricValue: 82.6,
    notes: [],
  }

  function prismaReturning(rows: unknown[]) {
    return {
      $queryRaw: jest.fn().mockResolvedValue(rows),
    } as unknown as PrismaClientWithinTransaction
  }

  it("keeps pcieGeneration in topNListingsByCostPerformance", async () => {
    const [listing] = await topNListingsByCostPerformance(
      "fp32TFLOPS",
      1,
      prismaReturning([{ ...row, pcieGeneration: 4 }]),
    )
    expect(listing.gpu.pcieGeneration).toBe(4)
  })

  it("keeps pcieGeneration in listingsByCostPerformanceBySlug", async () => {
    const [listing] = await listingsByCostPerformanceBySlug(
      "fp32-flops",
      undefined,
      prismaReturning([{ ...row, pcieGeneration: 4 }]),
    )
    expect(listing.gpu.pcieGeneration).toBe(4)
  })

  it("leaves pcieGeneration unset when the row has null", async () => {
    const [listing] = await listingsByCostPerformanceBySlug(
      "fp32-flops",
      undefined,
      prismaReturning([{ ...row, pcieGeneration: null }]),
    )
    expect(listing.gpu.pcieGeneration ?? null).toBeNull()
  })
})
