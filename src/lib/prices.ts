/**
 * Live prices. The shop's PC sends Holoo's sale prices (ARTICLE.Sel_Price) to the site;
 * the API adds the markup and returns toman per barcode. A set costs the sum of its watches.
 */
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { WatchVariant } from "@/lib/catalog";

export function usePrices() {
  return useQuery({ queryKey: ["prices"], queryFn: api.prices, staleTime: 5 * 60_000, retry: 1 });
}

export function variantPrice(prices: Record<string, number> | undefined, v: WatchVariant): number | undefined {
  if (!prices) return undefined;
  let sum = 0;
  for (const b of v.barcodes) {
    const p = prices[b];
    if (p === undefined) return undefined;
    sum += p;
  }
  return sum;
}
