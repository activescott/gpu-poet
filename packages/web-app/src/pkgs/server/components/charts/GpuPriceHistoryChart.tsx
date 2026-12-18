/**
 * GpuPriceHistoryChart - Shows price history for a single GPU.
 * Displays lowest average prices over time as a line chart.
 */
import type { JSX } from "react"
import type {
  LineChartConfig,
  ChartAnnotation,
} from "@/pkgs/isomorphic/model/news"
import { ChartJS, ChartContainer } from "@/pkgs/client/components/charts"
import {
  getHistoricalPriceData,
  PriceHistoryPoint,
} from "@/pkgs/server/db/ListingRepository"

const DEFAULT_MONTHS = 6
const MIN_DATA_POINTS = 2
const PERCENT_MULTIPLIER = 100
/** Minimum price difference to show average comparison */
const PRICE_DIFF_THRESHOLD = 10

interface PriceInsights {
  /** Percentage change in lowest average price from start to end of period */
  lowestAvgPriceChange: number
  /** Current (latest) lowest average price */
  currentLowestAvgPrice: number
  /** Average of lowest average prices over the period */
  periodLowestAvgPrice: number
  /** Whether the trend is up, down, or stable */
  trend: "up" | "down" | "stable"
  /** Number of days of data */
  daysOfData: number
}

/**
 * Calculates price insights from historical data.
 * Uses lowest average price (average of 3 lowest listings per day) for trends.
 */
function calculateInsights(data: PriceHistoryPoint[]): PriceInsights {
  const firstPoint = data[0]
  const lastPoint = data.at(-1)!

  const startLowestAvg = firstPoint.lowestAvgPrice
  const endLowestAvg = lastPoint.lowestAvgPrice

  const lowestAvgPriceChange =
    ((endLowestAvg - startLowestAvg) / startLowestAvg) * PERCENT_MULTIPLIER

  const periodLowestAvgPrice =
    data.reduce((sum, point) => sum + point.lowestAvgPrice, 0) / data.length

  // Consider stable if change is within ±3%
  const stableThreshold = 3
  let trend: "up" | "down" | "stable"
  if (lowestAvgPriceChange > stableThreshold) {
    trend = "up"
  } else if (lowestAvgPriceChange < -stableThreshold) {
    trend = "down"
  } else {
    trend = "stable"
  }

  return {
    lowestAvgPriceChange,
    currentLowestAvgPrice: endLowestAvg,
    periodLowestAvgPrice,
    trend,
    daysOfData: data.length,
  }
}

interface GpuPriceHistoryChartProps {
  /** GPU name (slug) used for data fetching */
  gpuName: string
  /** GPU label for display in chart title */
  gpuLabel: string
  /** Number of months of history to show (default: 6) */
  months?: number
  /** When provided, draws a vertical annotation line at this date on the chart */
  annotationDate?: Date
  /** Label text for the annotation line */
  annotationLabel?: string
}

/**
 * Builds the chart configuration from historical price data.
 */
function buildChartConfig(
  data: Awaited<ReturnType<typeof getHistoricalPriceData>>,
  gpuLabel: string,
  annotationDate?: Date,
  annotationLabel?: string,
): LineChartConfig {
  const labels = data.map((point) =>
    new Date(point.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  )

  let annotations: ChartAnnotation[] | undefined
  if (annotationDate) {
    const annotationDateLabel = annotationDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
    // Find the closest label to the annotation date
    const exactIndex = labels.indexOf(annotationDateLabel)
    if (exactIndex !== -1) {
      annotations = [
        {
          type: "line",
          xValue: labels[exactIndex],
          label: annotationLabel ?? annotationDateLabel,
          color: "primary",
        },
      ]
    }
  }

  return {
    id: "gpu-price-history",
    title: `${gpuLabel} Price History`,
    chartType: "line",
    unit: "$",
    xAxisLabel: "Date",
    yAxisLabel: "Price ($)",
    series: [
      {
        label: "Lowest Avg Price",
        color: "warning",
        data: data.map((point, index) => ({
          x: labels[index],
          y: Math.round(point.lowestAvgPrice),
        })),
      },
    ],
    annotations,
  }
}

/**
 * Returns the chart configuration for image generation.
 * Used by the image API route.
 */
export async function getGpuPriceHistoryConfig(
  gpuName: string,
  gpuLabel: string,
  months = DEFAULT_MONTHS,
): Promise<LineChartConfig> {
  const data = await getHistoricalPriceData(gpuName, months)
  return buildChartConfig(data, gpuLabel)
}

/**
 * React Server Component for rendering GPU price history chart.
 * Shows lowest average prices over time.
 */
export async function GpuPriceHistoryChart({
  gpuName,
  gpuLabel,
  months = DEFAULT_MONTHS,
  annotationDate,
  annotationLabel,
}: GpuPriceHistoryChartProps): Promise<JSX.Element> {
  const data = await getHistoricalPriceData(gpuName, months)
  const config = buildChartConfig(
    data,
    gpuLabel,
    annotationDate,
    annotationLabel,
  )

  const shareImageUrl = `/api/images/chart/GpuPriceHistoryChart?gpu=${encodeURIComponent(gpuName)}&months=${months}`

  // Check if we have enough data points for a meaningful trend
  const hasEnoughData = data.length >= MIN_DATA_POINTS

  if (!hasEnoughData) {
    return (
      <ChartContainer
        title={config.title}
        shareImageUrl={shareImageUrl}
        hashtags={["GPU", "GPUPrices", gpuLabel.replaceAll(/\s+/g, "")]}
      >
        <div className="alert alert-secondary">
          Insufficient historical data for price trends. More data will be
          available as we continue tracking prices.
        </div>
      </ChartContainer>
    )
  }

  const insights = calculateInsights(data)
  const changePercent = Math.abs(insights.lowestAvgPriceChange).toFixed(1)
  let trendText: string
  if (insights.trend === "up") {
    trendText = `up ${changePercent}%`
  } else if (insights.trend === "down") {
    trendText = `down ${changePercent}%`
  } else {
    trendText = "relatively stable"
  }

  return (
    <ChartContainer
      title={config.title}
      shareImageUrl={shareImageUrl}
      hashtags={["GPU", "GPUPrices", gpuLabel.replaceAll(/\s+/g, "")]}
    >
      {/* Editorial description and insights */}
      <p className="text-muted small mb-3">
        This chart tracks {gpuLabel} prices over the past {months} months based
        on eBay listings. The{" "}
        <strong className="text-warning">yellow line</strong> shows the average
        of the three lowest-priced listings each day—a useful indicator for
        finding deals.
      </p>
      <p className="text-muted small mb-3">
        <strong>Trend:</strong> Over this period, the lowest average price has
        been {trendText}. The current lowest average is{" "}
        <strong>
          ${Math.round(insights.currentLowestAvgPrice).toLocaleString()}
        </strong>
        {Math.abs(
          insights.currentLowestAvgPrice - insights.periodLowestAvgPrice,
        ) > PRICE_DIFF_THRESHOLD && (
          <>
            , compared to a typical{" "}
            <strong>
              ${Math.round(insights.periodLowestAvgPrice).toLocaleString()}
            </strong>{" "}
            over the period
          </>
        )}
        . The lowest average price is calculated as the average of the three
        lowest-priced listings each day.
      </p>

      <ChartJS config={config} height={400} showWatermark />
    </ChartContainer>
  )
}
