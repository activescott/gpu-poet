import type { MarketReportMetadata } from "../reports"

export const reportMetadata: MarketReportMetadata = {
  slug: "gpu-market-report-january-2027",
  title:
    "January 2027 GPU Price/Performance Rankings: The RTX 5090 Resale Price Passes $6,200, and Prices Rose on 64 of 83 GPUs",
  description:
    "Best bang for your buck GPUs ranked by $/FPS (1440p and 4K), $/INT8 TOP (inference), and $/TFLOP (training). Prices rose on 64 of 83 GPUs in December. The RTX 5090's best resale deal reached $6,216, 211% over MSRP, the RTX 5070 Ti's resale premium passed the RTX 5080's, and the RTX 3060 Ti still leads 1440p value at $1.37/FPS.",
  publishedAt: new Date("2027-01-01T16:00:00Z"),
  updatedAt: new Date("2027-01-01T16:00:00Z"),
  author: "Scott Willeke",
  tags: [
    "market-report",
    "gpu-prices",
    "price-performance",
    "ai-gpu",
    "gaming-gpu",
    "buying-guide",
  ],
  dateRange: { from: "2026-12", to: "2026-12" },
}
