const SLUGS_FROM = 2
const MAX_LENGTH = 100

function clean(value: string): string {
  return value
    .toLowerCase()
    .replaceAll(/[^\da-z]+/g, "-")
    .replaceAll(/^-+|-+$/g, "")
}

/**
 * Returns the EPN customid for a page: its type plus the slug when there is
 * one. Depends only on the path, so it is the same for every visitor.
 */
export function customIdForPath(pathname: string): string {
  const parts = pathname
    .split("/")
    .filter(Boolean)
    .map((p) => clean(p))
  const [first, second, third, fourth, fifth] = parts
  let id = "other"
  if (parts.length === 0) {
    id = "home"
  } else if (first === "gpu" && second === "ranking" && fourth) {
    id = `ranking-${fourth}`
  } else if (first === "gpu" && second === "shop" && third) {
    id = `shop-${third}`
  } else if (first === "gpu" && second === "learn" && third === "card") {
    id = fourth ? `card-${fourth}` : "card"
  } else if (first === "gpu" && second === "price-compare") {
    id = fourth ? `price-compare-${fourth}` : "price-compare"
  } else if (first === "gpu" && second === "learn" && third === "price") {
    id = fifth ? `price-${fifth}` : "price"
  } else if (first === "gpu" && second === "market-report" && third) {
    id = `market-report-${third.replace(/^gpu-market-report-/, "")}`
  } else if (first === "gpu" && second === "compare" && third) {
    id = `compare-${parts
      .slice(SLUGS_FROM)
      .filter((p) => p !== "vs")
      .join("-vs-")}`
  } else if (first === "news") {
    id = second ? `news-${second}` : "news"
  }
  return id.slice(0, MAX_LENGTH).replace(/-+$/, "")
}

/** Sets (replacing any existing value) the customid query param of a URL. */
export function withCustomId(url: string, customId: string): string {
  try {
    const parsed = new URL(url)
    parsed.searchParams.set("customid", customId)
    return parsed.toString()
  } catch {
    return url
  }
}
