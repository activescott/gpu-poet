import { renderToStaticMarkup } from "react-dom/server"
import { ListingAffiliateLink } from "./ListingAffiliateLink"
import { gpuWithNotes } from "@/testing/gpuFixture"
import type { Listing } from "@/pkgs/isomorphic/model"

let mockPathname = "/"
jest.mock("next/navigation", () => ({ usePathname: () => mockPathname }))
jest.mock("../analytics/reporter", () => ({
  AnalyticsActions: { BuyNow: "BuyNow" },
  useAnalytics: () => ({ trackAction: jest.fn() }),
}))

const listing = {
  itemId: "v1|1|0",
  priceValue: "100",
  gpu: gpuWithNotes([]),
} as unknown as Listing

function targetFor(
  pathname: string,
  to: string,
  source?: Listing["source"],
): string {
  mockPathname = pathname
  const html = renderToStaticMarkup(
    <ListingAffiliateLink to={to} listing={{ ...listing, source }}>
      Buy
    </ListingAffiliateLink>,
  )
  const href = /href="([^"]+)"/.exec(html)![1].replaceAll("&amp;", "&")
  return new URL(href, "https://x.test").searchParams.get("to")!
}

const EBAY_URL = "https://www.ebay.com/itm/1?campid=5&customid="

function customIdFor(pathname: string): string | null {
  return new URL(targetFor(pathname, EBAY_URL)).searchParams.get("customid")
}

describe("ListingAffiliateLink customid", () => {
  it("differs between a shop page and a price-compare page", () => {
    expect(customIdFor("/gpu/shop/nvidia-rtx-4090")).toBe(
      "shop-nvidia-rtx-4090",
    )
    expect(customIdFor("/gpu/price-compare/ai/fp16-tflops")).toBe(
      "price-compare-fp16-tflops",
    )
  })

  it("sets the customid on an explicit ebay listing", () => {
    const to = targetFor("/gpu/shop/x", EBAY_URL, "ebay")
    expect(new URL(to).searchParams.get("customid")).toBe("shop-x")
  })

  it("leaves an Amazon URL unchanged", () => {
    const url = "https://www.amazon.com/dp/B0ABC?tag=abc-20"
    expect(targetFor("/gpu/shop/x", url, "amazon")).toBe(url)
  })
})
