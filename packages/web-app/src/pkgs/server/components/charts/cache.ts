import { unstable_cache } from "next/cache"

/**
 * How long a market report chart's query result is cached, in seconds (24 h).
 * A report covers a closed month, so its numbers only change when listings
 * are excluded or fixed afterwards; those changes show up within a day.
 */
export const REPORT_CHART_REVALIDATE_SECONDS = 86_400

/**
 * Caches a chart's data query in Next's data cache for 24 h. The cache key is
 * the chart name plus the query's arguments (the report's date range), so each
 * report month is cached on its own.
 *
 * The report pages stay `force-dynamic` because the database is not reachable
 * during the Docker image build, so the cache sits on the query instead of the
 * page. Only the first request for a report after a deploy or an expiry runs
 * the queries.
 */
export function cacheChartQuery<TArgs extends unknown[], TResult>(
  chartName: string,
  query: (...args: TArgs) => Promise<TResult>,
): (...args: TArgs) => Promise<TResult> {
  return unstable_cache(query, ["report-chart", chartName], {
    revalidate: REPORT_CHART_REVALIDATE_SECONDS,
    tags: ["report-chart"],
  })
}
