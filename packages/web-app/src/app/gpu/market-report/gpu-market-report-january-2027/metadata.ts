import type { MarketReportMetadata } from "../reports"

export const reportMetadata: MarketReportMetadata = {
  slug: "gpu-market-report-january-2027",
  title:
    "January 2027 GPU Price/Performance Rankings: The RTX 5070 Ti Is Up 72% Since June, and Prices Rose on 62 of 83 GPUs",
  description:
    "Best bang for your buck GPUs ranked by $/FPS (1440p and 4K), $/INT8 TOP (inference), and $/TFLOP (training). Prices rose on 62 of 83 GPUs in December. The RTX 5070 Ti's best resale deal reached $1,240, 66% over MSRP, and the RTX 3060 Ti still leads 1440p value at $1.37/FPS.",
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
