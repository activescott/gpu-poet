import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ReportLayout, ChartSection } from "../components"
import {
  PriceHistoryChart,
  DollarsPerFpsChart,
  DollarsPerFps4kChart,
  DollarsPerTflopChart,
  DollarsPerInt8TopChart,
  ScalperPremiumChart,
} from "@/pkgs/server/components/charts"
import { reportMetadata } from "./metadata"

export async function generateMetadata(): Promise<Metadata> {
  const {
    slug,
    title,
    description,
    author,
    tags,
    publishedAt,
    updatedAt,
    dateRange,
  } = reportMetadata

  const ogImageUrl = `https://gpupoet.com/api/images/chart/DollarsPerFpsChart?from=${dateRange.from}&to=${dateRange.to}`

  return {
    title,
    description,
    authors: { name: author },
    keywords: [...tags, "GPU prices", "market report", "GPU deals"],
    publisher: "GPU Poet",
    openGraph: {
      title,
      description,
      url: `https://gpupoet.com/gpu/market-report/${slug}`,
      type: "article",
      publishedTime: publishedAt.toISOString(),
      modifiedTime: updatedAt.toISOString(),
      authors: [author],
      tags,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    },
    alternates: {
      canonical: `https://gpupoet.com/gpu/market-report/${slug}`,
    },
  }
}

export default async function December2026Report(): Promise<ReactNode> {
  const { dateRange } = reportMetadata

  return (
    <ReportLayout metadata={reportMetadata}>
      <div className="lead mb-5">
        <p>
          Prices rose again in November. Of the 82 GPUs with at least 3 listings
          in both October and November and an October best deal over $100, 58
          got more expensive, and 40 of the 49 gaming cards we track got more
          expensive. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5080">RTX 5080</Link> stood
          out: its best resale deal rose 25% to $1,663, 66% over MSRP, after
          selling below MSRP in June. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3060-ti">RTX 3060 Ti</Link>{" "}
          still leads 1440p value at $1.28/FPS. All prices here are best-deal
          pricing across eBay and Amazon (the average of the 3 cheapest
          listings).
        </p>
      </div>

      <ChartSection title="1440p Gaming Best Bang for Your Buck in December 2026">
        <p className="mb-4">
          The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3060-ti">RTX 3060 Ti</Link>{" "}
          leads again at $1.28/FPS, up 7%, and it is still 8GB. The 16GB step-up
          I pointed to last month, the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-6800-xt">RX 6800 XT</Link>, rose
          20%. That leaves the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7800-xt">RX 7800 XT</Link> only
          $108 more for about 23% more frames, plus AV1 encoding, which the 6800
          XT lacks. If you plan to keep the card a couple of years, the 7800 XT
          is the one I would buy now.
        </p>
        <DollarsPerFpsChart dateRange={dateRange} />
        <div className="alert alert-info mt-3">
          <strong>Find your GPU:</strong> Use the{" "}
          <Link href="/gpu/ranking/gaming/counter-strike-2-fps-2560x1440?filter.price[lte]=300&filter.metricValue[gte]=120">
            GPU Poet 1440p ranking page
          </Link>{" "}
          and filter by Counter-Strike 2 FPS at 1440p. Set a budget cap and a
          minimum FPS target to narrow the list to cards that fit your needs.
        </div>
      </ChartSection>

      <ChartSection title="4K Gaming Best Bang for Your Buck in December 2026">
        <p className="mb-4">
          The <Link href="/gpu/shop/amd-radeon-rx-7600">RX 7600</Link> leads
          again, an 8GB card that only ranks here because Counter-Strike 2
          barely touches memory at 4K. Last month&apos;s 4K pick, the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-xt">RX 7900 XT</Link>, rose
          20% and slipped to fourth. The{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-gre">RX 7900 GRE</Link> fell
          6% and now costs $154 less for about the same cost per frame, with
          16GB instead of 20GB. If you are buying for 4K today, I would take the
          GRE.
        </p>
        <DollarsPerFps4kChart dateRange={dateRange} />
        <div className="alert alert-info mt-3">
          <strong>Find your GPU:</strong> Use the{" "}
          <Link href="/gpu/ranking/gaming/counter-strike-2-fps-3840x2160?filter.price[lte]=600&filter.metricValue[gte]=120">
            GPU Poet 4K ranking page
          </Link>{" "}
          and filter by Counter-Strike 2 FPS at 4K. Set a budget cap and minimum
          FPS to find cards that can drive 4K smoothly.
        </div>
      </ChartSection>

      <ChartSection title="AI Inference Best Bang for Your Buck in December 2026">
        <p className="mb-4">
          The <Link href="/gpu/shop/intel-arc-b570">Arc B570</Link> takes the
          top spot back after the B580 rose 8%. The Intel catch has not changed:
          far less of the open source AI stack supports OneAPI than CUDA. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3080">RTX 3080</Link> is
          still the cheapest CUDA card at $1.48, with 10GB. The 12GB CUDA card
          with the lowest cost per TOPS, the{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3080-ti">RTX 3080 Ti</Link>,
          rose 14% and now costs 45% more per TOPS, up from 30% a month ago. If
          your models fit in 10GB, I would buy the 3080.
        </p>
        <DollarsPerInt8TopChart dateRange={dateRange} />
        <div className="alert alert-info mt-3">
          <strong>Find your GPU:</strong> Use the{" "}
          <Link href="/gpu/ranking/ai/int8-tops?filter.memoryCapacityGB[gte]=12">
            GPU Poet INT8 TOPS ranking page
          </Link>{" "}
          and filter by minimum VRAM to ensure the models you need will fit, or
          set a budget cap to find the best inference throughput in your price
          range.
        </div>
      </ChartSection>

      <ChartSection title="LLM Training and Fine-Tuning Best Bang for Your Buck in December 2026">
        <p className="mb-4">
          The <Link href="/gpu/shop/nvidia-tesla-p100">Tesla P100</Link> leads
          at $10.9/TFLOP, up from $8.4, and it is a 2016 card with no tensor
          cores that CUDA 13 dropped. Behind it, the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-gre">RX 7900 GRE</Link> moved
          up to second as the 7900 XT rose 20%. The gap from the 7900 XT ($717)
          to the 24GB{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-xtx">RX 7900 XTX</Link>{" "}
          ($968) widened to $251, from about $230 last month. If you can work on
          ROCm, the XTX is still where I would go for fine-tuning.
        </p>
        <DollarsPerTflopChart dateRange={dateRange} />
        <div className="alert alert-info mt-3">
          <strong>Find your GPU:</strong> Use the{" "}
          <Link href="/gpu/ranking/ai/fp32-flops?filter.memoryCapacityGB[gte]=16">
            GPU Poet FP32 TFLOPS ranking page
          </Link>{" "}
          and filter by 16GB+ VRAM to find training-capable cards. You can also
          rank by <Link href="/gpu/ranking/ai/memory-gb">total VRAM</Link> if
          model size is your primary constraint.
        </div>
      </ChartSection>

      <ChartSection title="The RTX 5080 Resale Price Went From Under MSRP to 66% Over Since June">
        <p className="mb-4">
          The <Link href="/gpu/shop/nvidia-geforce-rtx-5080">5080</Link>&apos;s
          best resale deal rose every month, from $933 in June, under its $999
          MSRP, to $1,663 in November (two of June&apos;s three cheapest were
          single-snapshot listings). It is not a few odd listings:
          October&apos;s ten cheapest ran $1,300 to $1,500, and November&apos;s
          $1,590 to $1,799. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5070-ti">5070 Ti</Link> and{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-4080-super">4080 Super</Link>{" "}
          rose too from August to October, and both slipped about 5% in
          November. If you need a 16GB NVIDIA card now, the 5070 Ti is $665 less
          and getting cheaper, and I would look there first.
        </p>
        <PriceHistoryChart
          dateRange={dateRange}
          gpus={[
            "nvidia-geforce-rtx-5080",
            "nvidia-geforce-rtx-4080",
            "nvidia-geforce-rtx-5070-ti",
            "nvidia-geforce-rtx-4080-super",
          ]}
        />
      </ChartSection>

      <ChartSection title="RTX 50 Premiums Over MSRP">
        <p className="mb-4">
          The <Link href="/gpu/shop/nvidia-geforce-rtx-5090">RTX 5090</Link>
          &apos;s premium fell from 199% to 180%, but that rests on one card at
          $5,199 and two at $5,800. November&apos;s next seven sat at $5,995 to
          $6,000, close to October&apos;s cheapest. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5060">RTX 5060</Link> (26%)
          is just off the chart, double its 13% a month ago. New on Amazon still
          costs more than resale on every RTX 50 card with enough Amazon
          listings to compare. A retail restock at MSRP beats both, so check
          Micro Center and Best Buy before you pay either.
        </p>
        <ScalperPremiumChart dateRange={dateRange} />
      </ChartSection>

      <ChartSection title="Other Notes">
        <ul className="mb-4">
          <li className="mb-2">
            <strong>The RTX 3090 is back at its launch price.</strong> Its best
            deal is $1,492, $7 under the $1,499 MSRP it launched at in 2020. In
            June it was $956. Two cheaper November listings disclosed VRAM
            faults, and I left them out.
          </li>
          <li className="mb-2">
            <strong>It was not only high-VRAM cards.</strong> Gaming cards with
            8GB or less rose 7.3% on average in November, against 8.4% for
            16GB-and-up cards.
          </li>
          <li className="mb-2">
            <strong>Datacenter cards were mixed again.</strong> The{" "}
            <Link href="/gpu/shop/nvidia-a10">A10</Link> rose 30% to $2,673 and
            the <Link href="/gpu/shop/nvidia-h100-pcie">H100 PCIe</Link> 15% to
            $35,320. The{" "}
            <Link href="/gpu/shop/nvidia-a100-pcie">A100 PCIe</Link> fell 20% to
            $9,999, but all three of its cheapest November listings disclose ECC
            errors, as October&apos;s did. The{" "}
            <Link href="/gpu/shop/nvidia-h200-nvl">H200 NVL</Link> was flat at
            about $36K, and two of its three cheapest listings were
            qualification samples (QS in the title) again.
          </li>
          <li className="mb-2">
            <strong>Former flagship discounts kept shrinking.</strong> Against
            original MSRP the{" "}
            <Link href="/gpu/shop/amd-radeon-rx-6950-xt">RX 6950 XT</Link> is
            53% below at $522, the{" "}
            <Link href="/gpu/shop/amd-radeon-rx-6900-xt">RX 6900 XT</Link> 53%
            below at $466, and the{" "}
            <Link href="/gpu/shop/nvidia-geforce-rtx-3080-ti">RTX 3080 Ti</Link>{" "}
            51% below at $586. A month ago they were 57% to 59% below.
          </li>
        </ul>
      </ChartSection>
    </ReportLayout>
  )
}

// Rendered per request: this route reads the database, which is not reachable
// during the Docker image build.
export const dynamic = "force-dynamic"
