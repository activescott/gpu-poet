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

export default async function January2027Report(): Promise<ReactNode> {
  const { dateRange } = reportMetadata

  return (
    <ReportLayout metadata={reportMetadata}>
      <div className="lead mb-5">
        <p>
          Prices rose again in December. Of the 83 GPUs with at least 3 listings
          in both November and December and a November best deal over $100, 62
          got more expensive and 20 got cheaper. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5070-ti">RTX 5070 Ti</Link>{" "}
          stood out: its best resale deal rose 24% to $1,240, 66% over MSRP and
          72% above June. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3060-ti">RTX 3060 Ti</Link>{" "}
          still leads 1440p value at $1.37/FPS. All prices here are best-deal
          pricing across eBay and Amazon (the average of the 3 cheapest
          listings).
        </p>
      </div>

      <ChartSection title="1440p Gaming Best Bang for Your Buck in January 2027">
        <p className="mb-4">
          The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3060-ti">RTX 3060 Ti</Link>{" "}
          leads again at $1.37/FPS, up 7%, and it is still 8GB. Two of its three
          cheapest listings are Amazon Renewed, so read the return terms. For
          16GB, the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7800-xt">RX 7800 XT</Link> now
          beats the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-6800-xt">RX 6800 XT</Link> on cost
          per frame: it costs $82 more for about 23% more frames. If you plan to
          keep the card a couple of years, that is the one I would buy.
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

      <ChartSection title="4K Gaming Best Bang for Your Buck in January 2027">
        <p className="mb-4">
          The <Link href="/gpu/shop/amd-radeon-rx-7600">RX 7600</Link> leads
          again, an 8GB card that only ranks here because Counter-Strike 2
          barely touches memory at 4K. Last month I would have taken the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-gre">RX 7900 GRE</Link>, but
          it rose 16% while the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-xt">RX 7900 XT</Link> rose
          4%. For $94 more the XT gets about 28% more frames and 20GB instead of
          16GB. If you are buying for 4K today, I would take the XT.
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

      <ChartSection title="AI Inference Best Bang for Your Buck in January 2027">
        <p className="mb-4">
          The <Link href="/gpu/shop/intel-arc-b570">Arc B570</Link> leads again
          at $1.35 per TOPS. The Intel catch has not changed: far less of the
          open source AI stack supports OneAPI than CUDA. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3070">RTX 3070</Link> is
          second, but it has only 8GB. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3080">RTX 3080</Link> is the
          cheapest CUDA card with 10GB or more. The 12GB{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3080-ti">RTX 3080 Ti</Link>{" "}
          now costs 27% more per TOPS, down from 45% a month ago, so if your
          models need 12GB it is a fairer deal than it was.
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

      <ChartSection title="LLM Training and Fine-Tuning Best Bang for Your Buck in January 2027">
        <p className="mb-4">
          The <Link href="/gpu/shop/nvidia-tesla-p100">Tesla P100</Link> fell to
          fourth after rising 48% to $16.2/TFLOP, and it is a 2016 card with no
          tensor cores that CUDA 13 dropped. The{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-gre">RX 7900 GRE</Link> and{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-xt">RX 7900 XT</Link> are now
          effectively tied, $94 apart, and the XT has 20GB against 16GB. The
          24GB <Link href="/gpu/shop/amd-radeon-rx-7900-xtx">RX 7900 XTX</Link>{" "}
          costs $283 more than the XT, up from $251. If you can work on ROCm, I
          would take the XT unless you need the 24GB.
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

      <ChartSection title="The RTX 5070 Ti Is Up 72% Since June and Now 66% Over MSRP">
        <p className="mb-4">
          The <Link href="/gpu/shop/nvidia-geforce-rtx-5070-ti">5070 Ti</Link>{" "}
          best resale deal went from $720 in June to $1,240, with $998 in
          November in between. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5080">5080</Link> slipped 3%
          to $1,617, so the gap between them shrank from $665 to $377. The three
          cheapest 5070 Ti listings each appear in a single snapshot, so they
          may already be gone. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-4080">4080</Link> is the
          cheaper 16GB card by $133, and if you can wait, I would.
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
          &apos;s premium rose from 180% to 211%, at $6,216 (up 11%), with its
          three cheapest listings at $6,100 to $6,300. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5060-ti">
            RTX 5060 Ti
          </Link>{" "}
          went from 52% to 63%. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5060">RTX 5060</Link> is
          still the smallest premium at 29%. A retail restock at MSRP beats all
          of these, so check Micro Center and Best Buy before you pay any of
          them.
        </p>
        <ScalperPremiumChart dateRange={dateRange} />
      </ChartSection>

      <ChartSection title="Other Notes">
        <ul className="mb-4">
          <li className="mb-2">
            <strong>The RTX 3090 got cheaper.</strong> Its best deal fell 13% to
            $1,299, $200 under its $1,499 MSRP, but the three cheapest listings
            are the same Zotac card from one seller with 42 feedback.
          </li>
          <li className="mb-2">
            <strong>The cheapest cards moved most.</strong> The{" "}
            <Link href="/gpu/shop/amd-radeon-rx-7600">RX 7600</Link> rose 24% to
            $272, and two of its three cheapest listings are single-snapshot,
            from sellers with 2 and 22 feedback. The{" "}
            <Link href="/gpu/shop/nvidia-tesla-p100">Tesla P100</Link> rose 48%
            to $172.
          </li>
          <li className="mb-2">
            <strong>I left the A100 PCIe out.</strong> Its four cheapest
            December listings, $7,499 to $7,999, are modded CMP 170HX 8GB cards
            with an A100 vBIOS, not real A100s, so its apparent 24% drop means
            nothing.
          </li>
          <li className="mb-2">
            <strong>Former flagship discounts.</strong> Against original MSRP
            the{" "}
            <Link href="/gpu/shop/nvidia-geforce-rtx-3080-ti">RTX 3080 Ti</Link>{" "}
            is 53% below at $561, the{" "}
            <Link href="/gpu/shop/amd-radeon-rx-6900-xt">RX 6900 XT</Link> 50%
            below at $500, and the{" "}
            <Link href="/gpu/shop/amd-radeon-rx-6950-xt">RX 6950 XT</Link> 48%
            below at $575.
          </li>
        </ul>
      </ChartSection>
    </ReportLayout>
  )
}

// Rendered per request: this route reads the database, which is not reachable
// during the Docker image build.
export const dynamic = "force-dynamic"
