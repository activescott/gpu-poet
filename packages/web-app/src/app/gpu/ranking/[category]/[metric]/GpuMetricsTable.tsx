"use client"
import { FormatCurrency } from "@/pkgs/client/components/FormatCurrency"
import { BootstrapIcon } from "@/pkgs/client/components/BootstrapIcon"
import Link from "next/link"
import {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
  type JSX,
  type CSSProperties,
  type KeyboardEvent,
  Fragment,
} from "react"
import { composeComparers } from "@/pkgs/isomorphic/collection"
import { PricedGpu } from "@/pkgs/server/db/GpuRepository"
import { isNil } from "lodash-es"
import {
  PERCENTILE_TOP_TIER,
  PERCENTILE_MIDDLE_TIER,
  TIER_THRESHOLDS,
  type TierThreshold,
} from "@/pkgs/isomorphic/model/tiers"
import {
  useAnalytics,
  AnalyticsActions,
} from "@/pkgs/client/analytics/reporter"

type RankingSortField = "price" | "percentile" | "dollarsPer" | "name"
type SortDirection = "asc" | "desc"

interface SortState {
  field: RankingSortField
  direction: SortDirection
}

const DEFAULT_DIRECTIONS: Record<RankingSortField, SortDirection> = {
  price: "asc",
  dollarsPer: "asc",
  percentile: "desc",
  name: "asc",
}

/** Number of leading rows compared to detect whether a sort changed row order. */
const TOP_ROW_SAMPLE_SIZE = 5

function getTopRowIds(gpus: PricedGpu[]): string[] {
  return gpus.slice(0, TOP_ROW_SAMPLE_SIZE).map((gpu) => gpu.gpu.name)
}

function topRowIdsEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false
  return a.every((id, index) => id === b[index])
}

type AriaSort = "ascending" | "descending" | "none"

function getAriaSort(isActive: boolean, direction: SortDirection): AriaSort {
  if (!isActive) return "none"
  return direction === "asc" ? "ascending" : "descending"
}

function getDollarsPer(gpu: PricedGpu): number | null {
  const metricValue = gpu.metricValue
  if (
    gpu.price.activeListingCount > 0 &&
    !isNil(metricValue) &&
    metricValue > 0
  ) {
    const cost = gpu.price.minPrice / metricValue
    return Number.isFinite(cost) ? cost : null
  }
  return null
}

function getSortableValue(
  gpu: PricedGpu,
  field: RankingSortField,
): number | string {
  switch (field) {
    case "price": {
      return gpu.price.minPrice
    }
    case "percentile": {
      return gpu.percentile ?? -1
    }
    case "dollarsPer": {
      return getDollarsPer(gpu) ?? Number.MAX_VALUE
    }
    case "name": {
      return gpu.gpu.label.toLowerCase()
    }
  }
}

const FIELDS_REQUIRING_LISTINGS: ReadonlySet<RankingSortField> = new Set([
  "price",
  "dollarsPer",
])

export function sortGpusByField(
  gpus: PricedGpu[],
  field: RankingSortField,
  direction: SortDirection,
): PricedGpu[] {
  const noListingsToBottom = (a: PricedGpu, b: PricedGpu): number => {
    if (a.price.activeListingCount === 0) return 1
    return b.price.activeListingCount === 0 ? -1 : 0
  }

  const fieldComparer = (a: PricedGpu, b: PricedGpu): number => {
    const aVal = getSortableValue(a, field)
    const bVal = getSortableValue(b, field)
    if (aVal < bVal) return direction === "asc" ? -1 : 1
    if (aVal > bVal) return direction === "asc" ? 1 : -1
    return 0
  }

  const comparer = FIELDS_REQUIRING_LISTINGS.has(field)
    ? composeComparers(noListingsToBottom, fieldComparer)
    : fieldComparer
  return [...gpus].sort(comparer)
}

const PERCENT_MULTIPLIER = 100
const DIVISOR_LAST_DIGIT = 10
const DIVISOR_LAST_TWO_DIGITS = 100
// English ordinal suffix rules: 11th, 12th, 13th are exceptions to 1st, 2nd, 3rd
const ORDINAL_EXCEPTION_MIN = 11
const ORDINAL_EXCEPTION_MAX = 13
const ORDINAL_FIRST = 1
const ORDINAL_SECOND = 2
const ORDINAL_THIRD = 3

/**
 * Formats a percentile (0-1) as an ordinal string (e.g., "95th")
 */
function formatPercentileOrdinal(percentile: number): string {
  const percentValue = Math.round(percentile * PERCENT_MULTIPLIER)
  const suffix = getOrdinalSuffix(percentValue)
  return `${percentValue}${suffix}`
}

function getOrdinalSuffix(n: number): string {
  const lastDigit = n % DIVISOR_LAST_DIGIT
  const lastTwoDigits = n % DIVISOR_LAST_TWO_DIGITS
  if (
    lastTwoDigits >= ORDINAL_EXCEPTION_MIN &&
    lastTwoDigits <= ORDINAL_EXCEPTION_MAX
  ) {
    return "th"
  }
  switch (lastDigit) {
    case ORDINAL_FIRST: {
      return "st"
    }
    case ORDINAL_SECOND: {
      return "nd"
    }
    case ORDINAL_THIRD: {
      return "rd"
    }
    default: {
      return "th"
    }
  }
}

/**
 * Calculate cost-per-metric percentiles for all GPUs.
 * Lower cost is better, so we invert the ranking (lowest cost = highest percentile).
 * Returns a Map of GPU name to percentile (0-1).
 */
function calculateCostPercentiles(gpus: PricedGpu[]): Map<string, number> {
  // Get valid cost values (GPUs with both listings and metric data)
  const validCosts: { name: string; cost: number }[] = []
  for (const gpu of gpus) {
    const metricValue = gpu.metricValue
    if (
      gpu.price.activeListingCount > 0 &&
      !isNil(metricValue) &&
      metricValue > 0
    ) {
      // Calculate dollars per metric unit
      const cost = gpu.price.minPrice / metricValue
      if (Number.isFinite(cost)) {
        validCosts.push({ name: gpu.gpu.name, cost })
      }
    }
  }

  if (validCosts.length === 0) {
    return new Map()
  }

  // Sort by cost ascending (lowest first)
  validCosts.sort((a, b) => a.cost - b.cost)

  // Calculate percentile using CUME_DIST style (inverted since lower is better)
  // Lowest cost gets highest percentile
  const percentileMap = new Map<string, number>()
  for (let i = 0; i < validCosts.length; i++) {
    // Invert: position 0 (lowest cost) should be ~100th percentile
    const percentile = (validCosts.length - i) / validCosts.length
    percentileMap.set(validCosts[i].name, percentile)
  }

  return percentileMap
}

interface GpuMetricsTableProps {
  metricUnit: string
  gpuList: PricedGpu[]
  /** When set, limits the number of displayed rows */
  maxRows?: number
  /** When false, hides tier dividers. Default: true */
  showTierDividers?: boolean
  /** When provided, renders a header with link above the table */
  header?: { title: string; href: string }
}

export function GpuMetricsTable({
  metricUnit,
  gpuList,
  maxRows,
  showTierDividers = true,
  header,
}: GpuMetricsTableProps): JSX.Element {
  const [sort, setSort] = useState<SortState>({
    field: "dollarsPer",
    direction: "asc",
  })

  const sortedGpus = useMemo(
    () => sortGpusByField(gpuList, sort.field, sort.direction),
    [gpuList, sort.field, sort.direction],
  )

  const costPercentiles = useMemo(
    () => calculateCostPercentiles(gpuList),
    [gpuList],
  )

  const handleHeaderClick = useCallback((field: RankingSortField) => {
    setSort((prev) =>
      prev.field === field
        ? { field, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { field, direction: DEFAULT_DIRECTIONS[field] },
    )
  }, [])

  const analytics = useAnalytics()
  const mountTimeRef = useRef<number | null>(null)
  const prevSortRef = useRef<SortState>(sort)
  const prevTopRowIdsRef = useRef<string[]>(getTopRowIds(sortedGpus))

  useEffect(() => {
    mountTimeRef.current = Date.now()
  }, [])

  // Fires only when `sort` has actually changed since the last time this ran,
  // so it reports one event per header click rather than per render. This is
  // the only place that knows both the previous and the resulting sort state,
  // which avoids re-deriving `prevSortField`/`prevSortDirection` from a
  // closure that could go stale between the click and this effect running.
  useEffect(() => {
    const prevSort = prevSortRef.current
    if (
      prevSort.field === sort.field &&
      prevSort.direction === sort.direction
    ) {
      return
    }

    const topRowIds = getTopRowIds(sortedGpus)
    const topRowsChanged = !topRowIdsEqual(prevTopRowIdsRef.current, topRowIds)
    const zeroListingRowCount = gpuList.reduce(
      (count, gpu) => (gpu.price.activeListingCount === 0 ? count + 1 : count),
      0,
    )

    analytics.trackAction(AnalyticsActions.HeaderSortClick, {
      field: sort.field,
      prev_sort_field: prevSort.field,
      prev_sort_direction: prevSort.direction,
      next_sort_field: sort.field,
      next_sort_direction: sort.direction,
      row_count: gpuList.length,
      zero_listing_row_count: zeroListingRowCount,
      ms_since_mount:
        mountTimeRef.current === null ? -1 : Date.now() - mountTimeRef.current,
      top_rows_changed: topRowsChanged,
    })

    prevSortRef.current = sort
    prevTopRowIdsRef.current = topRowIds
  }, [sort, gpuList, sortedGpus, analytics])

  const renderedTiers = new Set<number>()
  const displayGpus = maxRows ? sortedGpus.slice(0, maxRows) : sortedGpus
  const showTiers = showTierDividers && sort.field === "percentile"

  return (
    <div className="table-responsive-lg">
      {header && (
        <div className="my-container-card-header">
          <h4>
            <Link className="underline-on-hover text-accent" href={header.href}>
              {header.title} →
            </Link>
          </h4>
        </div>
      )}
      <table className="table table-hover">
        <thead>
          <tr>
            <SortableHeader
              field="name"
              label="GPU"
              activeField={sort.field}
              direction={sort.direction}
              onClick={handleHeaderClick}
              style={{ textAlign: "left", whiteSpace: "nowrap", width: "1%" }}
            />
            <SortableHeader
              field="price"
              label="Lowest Average Price"
              activeField={sort.field}
              direction={sort.direction}
              onClick={handleHeaderClick}
              style={{ textAlign: "right", whiteSpace: "nowrap", width: "1%" }}
            />
            <SortableHeader
              field="percentile"
              label="Raw Performance Ranking (Percentile)"
              activeField={sort.field}
              direction={sort.direction}
              onClick={handleHeaderClick}
              style={{
                textAlign: "left",
                whiteSpace: "nowrap",
                minWidth: "200px",
              }}
            />
            <SortableHeader
              field="dollarsPer"
              label={`$ per ${metricUnit}`}
              activeField={sort.field}
              direction={sort.direction}
              onClick={handleHeaderClick}
              style={{ textAlign: "right", whiteSpace: "nowrap", width: "1%" }}
            />
          </tr>
        </thead>
        <tbody>
          {displayGpus.map((pricedGpu) => {
            const metricValue = pricedGpu.metricValue
            const hasListings = pricedGpu.price.activeListingCount > 0
            const hasMetricValue = !isNil(metricValue) && metricValue > 0
            const percentile = pricedGpu.percentile
            // Calculate dollars per metric unit
            const dollarsPer =
              hasMetricValue && hasListings
                ? pricedGpu.price.minPrice / metricValue
                : 0

            const tierDividers: TierThreshold[] = []
            if (showTiers && percentile !== undefined) {
              for (const tier of TIER_THRESHOLDS) {
                if (
                  !renderedTiers.has(tier.percentile) &&
                  percentile < tier.percentile
                ) {
                  tierDividers.push(tier)
                  renderedTiers.add(tier.percentile)
                }
              }
            }

            return (
              <Fragment key={pricedGpu.gpu.name}>
                {/* Render tier dividers if needed */}
                {tierDividers.map((tier) => (
                  <tr key={`tier-${tier.percentile}`}>
                    <td
                      colSpan={4}
                      className="text-muted fst-italic text-center py-2"
                      style={{
                        borderTop: "2px dashed var(--bs-secondary)",
                        borderBottom: "2px dashed var(--bs-secondary)",
                      }}
                    >
                      ↑ {tier.label} ↑
                    </td>
                  </tr>
                ))}

                {/* GPU row */}
                <tr>
                  {/* GPU Name */}
                  <td className="text-start" style={{ whiteSpace: "nowrap" }}>
                    <Link href={`/gpu/learn/card/${pricedGpu.gpu.name}`}>
                      {pricedGpu.gpu.label}
                    </Link>
                  </td>

                  {/* Lowest Average Price */}
                  <td className="text-end">
                    {hasListings ? (
                      <Link href={`/gpu/shop/${pricedGpu.gpu.name}`}>
                        <FormatCurrency
                          currencyValue={pricedGpu.price.minPrice}
                          forceInteger
                        />
                      </Link>
                    ) : (
                      <span className="text-muted">no listings</span>
                    )}
                  </td>

                  {/* Raw Performance Ranking */}
                  <td>
                    {hasMetricValue && percentile !== undefined ? (
                      <div
                        className="progress"
                        role="progressbar"
                        aria-valuenow={Math.round(
                          percentile * PERCENT_MULTIPLIER,
                        )}
                        aria-valuemin={0}
                        aria-valuemax={PERCENT_MULTIPLIER}
                      >
                        <div
                          className="progress-bar"
                          style={{
                            width: `${percentile * PERCENT_MULTIPLIER}%`,
                          }}
                        >
                          {formatPercentileOrdinal(percentile)} @ {metricValue}{" "}
                          {metricUnit}
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted">metric n/a</span>
                    )}
                  </td>

                  {/* $ per Performance */}
                  <td className="text-end">
                    {hasListings && hasMetricValue ? (
                      <span
                        className={(() => {
                          const costPercentile = costPercentiles.get(
                            pricedGpu.gpu.name,
                          )
                          if (costPercentile === undefined) return ""
                          if (costPercentile >= PERCENTILE_TOP_TIER)
                            return "text-success"
                          if (costPercentile >= PERCENTILE_MIDDLE_TIER)
                            return "text-warning"
                          return "text-danger"
                        })()}
                      >
                        <FormatCurrency value={dollarsPer} />
                      </span>
                    ) : (
                      <span className="text-muted">
                        {hasListings ? "metric n/a" : "no listings"}
                      </span>
                    )}
                  </td>
                </tr>
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

interface SortableHeaderProps {
  field: RankingSortField
  label: string
  activeField: RankingSortField
  direction: SortDirection
  onClick: (field: RankingSortField) => void
  style?: CSSProperties
}

function SortableHeader({
  field,
  label,
  activeField,
  direction,
  onClick,
  style,
}: SortableHeaderProps): JSX.Element {
  const isActive = field === activeField
  const ariaSort = getAriaSort(isActive, direction)

  const handleKeyDown = (event: KeyboardEvent<HTMLTableCellElement>): void => {
    if (event.key === "Enter") {
      onClick(field)
    } else if (event.key === " ") {
      // Space scrolls the page by default; this header is not a <button> so
      // the browser does not suppress that behavior on its own.
      event.preventDefault()
      onClick(field)
    }
  }

  return (
    <th
      style={{ ...style, cursor: "pointer", userSelect: "none" }}
      onClick={() => onClick(field)}
      role="button"
      tabIndex={0}
      aria-sort={ariaSort}
      onKeyDown={handleKeyDown}
    >
      {label}{" "}
      {isActive ? (
        <BootstrapIcon
          icon={direction === "asc" ? "sort-up" : "sort-down"}
          size="xs"
        />
      ) : (
        <BootstrapIcon icon="arrow-down-up" size="xs" />
      )}
    </th>
  )
}
