/**
 * Live prices and stock. The shop's PC sends Holoo's sale prices and stock to the site;
 * the API adds the markup and returns toman per barcode. A set costs the sum of its watches.
 */
import { useQuery } from "@tanstack/react-query";
import { api, type PriceList, type StockTexts } from "@/lib/api";
import { formatNumber, type Locale, type WatchVariant } from "@/lib/catalog";


export function usePrices() {
  return useQuery({ queryKey: ["prices"], queryFn: api.prices, staleTime: 5 * 60_000, retry: 1 });
}

export function variantPrice(list: PriceList | undefined, v: WatchVariant): number | undefined {
  if (!list) return undefined;
  const watches = v.options ?? v.barcodes.map((b) => [b]);
  let sum = 0;
  for (const codes of watches) {
    const known = codes.map((b) => list.prices[b]).filter((p) => p !== undefined);
    if (known.length === 0) return undefined;
    sum += Math.max(...known);
  }
  return sum || undefined;
}

export type StockLevel = "in" | "low" | "out";

/** English has fixed texts; the Persian ones are written in the staff panel. */
const english: Omit<StockTexts, "limit"> = { in: "In stock", low: "Only {n} left in stock", out: "Out of stock" };

export function stockText(template: string, n: number, locale: Locale) {
  return template.replaceAll("{n}", formatNumber(n, locale));
}

export const outOfStock = (list: PriceList | undefined, locale: Locale) => ({
  level: "out" as const,
  text: (locale === "fa" && list?.stock?.out) || (locale === "fa" ? "ناموجود" : english.out),
});

/** A set is only as available as the scarcer of its two watches. Undefined until Holoo has sent a figure. */
export function variantStock(
  list: PriceList | undefined,
  v: WatchVariant,
  locale: Locale,
): { level: StockLevel; text: string } | undefined {
  const stock = list?.stock;
  if (!stock) return undefined;
  const left = (v.options?.flat() ?? v.barcodes).map((b) => stock.left[b]);
  if (left.length === 0 || left.some((x) => x === undefined)) return undefined;
  const n = Math.min(...(left as number[]));
  const level: StockLevel = n <= 0 ? "out" : n <= stock.limit ? "low" : "in";
  return { level, text: stock[level] && stockText(locale === "fa" ? stock[level] : english[level], n, locale) };
}
