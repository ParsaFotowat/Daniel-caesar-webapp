import type { StockLevel } from "@/lib/prices";
import { cn } from "@/lib/utils";

const tone: Record<StockLevel, [string, string]> = {
  in: ["bg-emerald-600", "text-emerald-700"],
  low: ["bg-amber-500", "text-amber-800"],
  out: ["bg-muted-foreground/50", "text-muted-foreground"],
};

export function StockLine({ stock, className }: { stock: { level: StockLevel; text: string } | undefined; className?: string }) {
  if (!stock?.text) return null;
  const [dot, text] = tone[stock.level];
  return (
    <p className={cn("flex items-center gap-1.5 font-medium", text, className)}>
      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dot)} />
      {stock.text}
    </p>
  );
}
