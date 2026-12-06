import { customIdForPath, withCustomId } from "./affiliateCustomId"

describe("customIdForPath", () => {
  it.each([
    ["/", "home"],
    ["/gpu/ranking/ai/fp16-tflops", "ranking-fp16-tflops"],
    ["/gpu/shop/nvidia-rtx-4090", "shop-nvidia-rtx-4090"],
    ["/gpu/learn/card/nvidia-rtx-4090", "card-nvidia-rtx-4090"],
    ["/gpu/price-compare", "price-compare"],
    ["/gpu/price-compare/ai/fp16-tflops", "price-compare-fp16-tflops"],
    ["/gpu/learn/price/2026-11/nvidia-rtx-4090", "price-nvidia-rtx-4090"],
    [
      "/gpu/market-report/gpu-market-report-november-2026",
      "market-report-november-2026",
    ],
    ["/gpu/compare/nvidia-rtx-4090", "compare-nvidia-rtx-4090"],
    [
      "/gpu/compare/nvidia-rtx-4090/vs/amd-rx-7900-xtx",
      "compare-nvidia-rtx-4090-vs-amd-rx-7900-xtx",
    ],
    ["/news", "news"],
    ["/news/some-article", "news-some-article"],
    ["/about", "other"],
  ])("maps %s to %s", (path, expected) => {
    expect(customIdForPath(path)).toBe(expected)
  })

  it("keeps the id within 100 characters and URL-safe", () => {
    const id = customIdForPath(`/gpu/shop/${"A_b".repeat(100)}`)
    expect(id.length).toBeLessThanOrEqual(100)
    expect(id).toMatch(/^[\da-z-]+$/)
  })

  it("does not end with a dash after truncation", () => {
    const id = customIdForPath(`/gpu/shop/${"a".repeat(94)}-b`)
    expect(id).toHaveLength(99)
    expect(id).not.toMatch(/-$/)
  })
})

describe("withCustomId", () => {
  it("adds customid to a URL without one", () => {
    const url = withCustomId("https://www.ebay.com/itm/1?campid=5", "card-x")
    expect(new URL(url).searchParams.get("customid")).toBe("card-x")
    expect(new URL(url).searchParams.get("campid")).toBe("5")
  })

  it("replaces an empty or stale customid", () => {
    const url = withCustomId(
      "https://www.ebay.com/itm/1?customid=&campid=5&customid=old",
      "shop-x",
    )
    expect(new URL(url).searchParams.getAll("customid")).toEqual(["shop-x"])
  })

  it("returns an unparseable URL unchanged", () => {
    expect(withCustomId("not a url", "card-x")).toBe("not a url")
  })
})
