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
          Prices rose again in December, and more widely than in November. Of
          the 83 significant GPUs
          <sup>
            <a href="#note-1">1</a>
          </sup>{" "}
          64 got more expensive, including 42 of the 47 gaming cards we track.
          The <Link href="/gpu/shop/nvidia-geforce-rtx-5090">RTX 5090</Link>
          &apos;s best resale deal passed $6,200, 211% over MSRP, and the{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5070-ti">
            RTX 5070 Ti
          </Link>{" "}
          now carries a bigger resale premium than the 5080. The{" "}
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
          leads again at $1.37/FPS, up 7%, and it is still an 8GB card. The{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7600">RX 7600</Link> rose 24% and
          held second, also with 8GB. The cheapest 16GB card here is the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-6800">RX 6800</Link>, about $140
          more than the 3060 Ti, and the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7800-xt">RX 7800 XT</Link> adds
          about 46% more frames for $177 on top of that. If you want a card that
          keeps up with new games&apos; textures for a few years, I would
          stretch to the 7800 XT.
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
          The <Link href="/gpu/shop/amd-radeon-rx-7600">RX 7600</Link> leads 4K
          value for the same reason as last month: Counter-Strike 2 barely
          touches memory at 4K. I would not run newer games at 4K on an 8GB
          card. Last month&apos;s pick, the{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-gre">RX 7900 GRE</Link>, rose
          21% and fell to ninth. The{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-xt">RX 7900 XT</Link> rose
          only 5% and is fourth, with 20GB. If you are buying for 4K today, the
          7900 XT is the card I would take.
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
          The <Link href="/gpu/shop/intel-arc-b570">Arc B570</Link> and{" "}
          <Link href="/gpu/shop/intel-arc-b580">Arc B580</Link> lead again, up
          6% and 9%. Far less of the open source AI stack supports Intel&apos;s
          oneAPI than CUDA, so for most people the choice starts at the{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3080">RTX 3080</Link>, the
          cheapest CUDA card per TOPS with 10GB or more. The 12GB{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-3080-ti">RTX 3080 Ti</Link>{" "}
          fell 4% while the 3080 rose 9%, so its extra cost per TOPS shrank from
          45% to 27%. If your models need 12GB, this is a good month to buy the
          3080 Ti.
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
          Three Radeon RX 7000 cards now hold the top three. Last month&apos;s
          leader, the <Link href="/gpu/shop/nvidia-tesla-p100">Tesla P100</Link>
          , fell to fourth after its best deal rose 48% to $172. In July it was
          $72. Read the Radeon FP32 figures with care: RDNA 3 counts dual-issue
          instructions that training code rarely keeps busy, and ROCm support on
          consumer cards still trails CUDA. If you can work on ROCm, the 20GB{" "}
          <Link href="/gpu/shop/amd-radeon-rx-7900-xt">RX 7900 XT</Link> costs
          about the same per TFLOP as the 16GB cards, and it is the one I would
          pick.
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

      <ChartSection title="The RTX 5070 Ti Now Carries a Bigger Resale Premium Than the RTX 5080">
        <p className="mb-4">
          The <Link href="/gpu/shop/nvidia-geforce-rtx-5070-ti">5070 Ti</Link>
          &apos;s best resale deal is 66% over MSRP, against 62% for the{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5080">5080</Link>, and $377
          separates them, down from $665 in November. Its 24% jump overstates
          the month: two cheap November listings, at $900 and $965, were up only
          briefly, and against the rest of November&apos;s cheapest the rise is
          about 5%. Since July, though, the 5070 Ti is up 54% and the{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5070">5070</Link> 56%. If you
          need a 16GB NVIDIA card, price the 5080 before you settle on a 5070
          Ti.
        </p>
        <PriceHistoryChart
          dateRange={dateRange}
          gpus={[
            "nvidia-geforce-rtx-5080",
            "nvidia-geforce-rtx-5070-ti",
            "nvidia-geforce-rtx-5070",
            "nvidia-geforce-rtx-4080-super",
          ]}
        />
      </ChartSection>

      <ChartSection title="RTX 50 Premiums Over MSRP">
        <p className="mb-4">
          The <Link href="/gpu/shop/nvidia-geforce-rtx-5090">RTX 5090</Link>
          &apos;s premium rose from 180% to 211%, and this time it is not a few
          odd listings: December&apos;s ten cheapest ran $6,100 to $6,499.
          November&apos;s 180% leaned on one card at $5,199. The{" "}
          <Link href="/gpu/shop/nvidia-geforce-rtx-5060">RTX 5060</Link>, just
          off the chart at 29%, is the only RTX 50 card under 40%. New on Amazon
          still costs more than resale on every RTX 50 card. A retail restock at
          MSRP beats both, so check Micro Center and Best Buy before you pay
          either.
        </p>
        <ScalperPremiumChart dateRange={dateRange} />
      </ChartSection>

      <ChartSection title="Other Notes">
        <ul className="mb-4">
          <li className="mb-2">
            <strong>The RTX 3090&apos;s 13% drop is one seller.</strong> Its
            best deal fell to $1,299 from $1,492, but its three cheapest
            December listings came from one seller with 42 feedback, listing the
            same Zotac card three times. Without them it is $1,428, down 4%.
          </li>
          <li className="mb-2">
            <strong>Last-generation high-end cards rose past MSRP.</strong> The{" "}
            <Link href="/gpu/shop/nvidia-geforce-rtx-4080-super">
              RTX 4080 Super
            </Link>{" "}
            rose 18% to $1,265, 27% over its $999 MSRP, and the{" "}
            <Link href="/gpu/shop/amd-radeon-rx-7900-xtx">RX 7900 XTX</Link> is
            now $1,029, above its $999 MSRP.
          </li>
          <li className="mb-2">
            <strong>Datacenter cards mostly rose.</strong> The{" "}
            <Link href="/gpu/shop/nvidia-a10">A10</Link> rose 30% for the second
            month running, to $3,482 from $2,673 (and $2,052 in October). The{" "}
            <Link href="/gpu/shop/nvidia-h100-pcie">H100 PCIe</Link> rose 11% to
            $39,175 and the <Link href="/gpu/shop/nvidia-a40">A40</Link> 26% to
            $3,774. Five of the{" "}
            <Link href="/gpu/shop/nvidia-a100-pcie">A100 PCIe</Link>&apos;s ten
            cheapest December listings were CMP 170HX mining cards with a
            modified BIOS, filed as A100s. I left them out, which puts the A100
            at $9,932, about flat.
          </li>
          <li className="mb-2">
            <strong>Some former flagships are still far below MSRP.</strong> The{" "}
            <Link href="/gpu/shop/nvidia-geforce-rtx-3080-ti">RTX 3080 Ti</Link>{" "}
            is 53% below its $1,199 MSRP at $561, and the{" "}
            <Link href="/gpu/shop/amd-radeon-rx-6900-xt">RX 6900 XT</Link> is
            50% below its $999 MSRP at $500.
          </li>
        </ul>
      </ChartSection>

      <hr className="mt-5 mb-3" />
      <p className="small text-body-secondary" id="note-1">
        <strong>1.</strong> A GPU is significant when it had at least 3 listings
        in both November and December and a November best deal over $100.
      </p>
    </ReportLayout>
  )
}

// Rendered per request: this route reads the database, which is not reachable
// during the Docker image build.
export const dynamic = "force-dynamic"
