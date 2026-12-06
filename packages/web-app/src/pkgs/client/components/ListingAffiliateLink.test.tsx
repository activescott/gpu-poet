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

function customIdFor(pathname: string): string | null {
  mockPathname = pathname
  const html = renderToStaticMarkup(
    <ListingAffiliateLink
      to="https://www.ebay.com/itm/1?campid=5&customid="
      listing={listing}
    >
      Buy
    </ListingAffiliateLink>,
  )
  const href = /href="([^"]+)"/.exec(html)![1].replaceAll("&amp;", "&")
  const to = new URL(href, "https://x.test").searchParams.get("to")!
  return new URL(to).searchParams.get("customid")
}

describe("ListingAffiliateLink customid", () => {
  it("differs between a ranking page and a card page", () => {
    expect(customIdFor("/gpu/ranking/ai/fp16-tflops")).toBe(
      "ranking-fp16-tflops",
    )
    expect(customIdFor("/gpu/learn/card/nvidia-rtx-4090")).toBe(
      "card-nvidia-rtx-4090",
    )
  })
})
