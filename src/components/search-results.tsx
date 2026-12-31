import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { StockLine } from "@/components/stock-line";
import { whatsapp } from "@/lib/business";
import { formatNumber, genderLabels, isGone, isScenic, photo, strapLabels } from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";
import { outOfStock, usePrices, variantPrice, variantStock } from "@/lib/prices";
import { findWatches } from "@/lib/search";
import { cn } from "@/lib/utils";

const copy = {
  en: { none: "This model is not on the site.", ask: "Ask us on WhatsApp", askText: (q: string) => `Hello, do you have the watch “${q}”?`, all: (n: string) => `See all ${n} results`, colour: "Colour", toman: "toman" },
  fa: { none: "این مدل در سایت پیدا نشد.", ask: "در واتساپ بپرسید", askText: (q: string) => `سلام، ساعت «${q}» را موجود دارید؟`, all: (n: string) => `دیدن هر ${n} نتیجه`, colour: "رنگ", toman: "تومان" },
};

export function NoResult({ query, className }: { query: string; className?: string }) {
  const { locale } = useLanguage();
  const t = copy[locale];
  return (
    <div className={cn("text-center text-sm text-muted-foreground", className)}>
      <p>{t.none}</p>
      <a href={whatsapp(t.askText(query))} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-primary">
        <MessageCircle className="size-4" />
        {t.ask}
      </a>
    </div>
  );
}

const SHOWN = 6;

export default function SearchResults({ query, onPick }: { query: string; onPick: () => void }) {
  const { locale } = useLanguage();
  const t = copy[locale];
  const prices = usePrices();
  const hits = findWatches(query);
  if (hits.length === 0) return <NoResult query={query} className="py-6" />;
  return (
    <>
      <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
        {hits.slice(0, SHOWN).map(({ model, variant, exact }) => {
          const gone = isGone(model, variant);
          const price = gone ? undefined : variantPrice(prices.data, variant);
          return (
            <li key={model.slug} className="border-b border-border">
              <Link to="/watches/$slug" params={{ slug: model.slug }} search={{ c: variant.code }} onClick={onPick} className="group flex items-center gap-3 py-2.5">
                <span className="size-16 shrink-0 overflow-hidden rounded-lg bg-surface-deep">
                  <img src={photo(variant.image)} alt="" className={cn("size-full", isScenic(model) ? "object-cover" : "object-contain p-1 mix-blend-multiply")} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-start text-lg font-bold group-hover:text-primary"><span className="font-ref">{model.ref}</span></span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {pick(genderLabels[model.gender], locale)} · {pick(strapLabels[model.strap], locale)}
                    {exact && ` · ${pick(variant.dial, locale)}${isScenic(model) ? "" : ` (${t.colour} ${variant.code})`}`}
                  </span>
                </span>
                <span className="shrink-0 text-end">
                  {price !== undefined && (
                    <span className="block text-sm font-bold">
                      {formatNumber(price, locale)} <small className="font-normal text-muted-foreground">{t.toman}</small>
                    </span>
                  )}
                  <StockLine stock={gone ? outOfStock(prices.data, locale) : variantStock(prices.data, variant, locale)} className="mt-0.5 justify-end text-xs" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {hits.length > SHOWN && (
        <Link to="/watches" search={{ q: query.trim() }} onClick={onPick} className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-primary">
          {t.all(formatNumber(hits.length, locale))}
        </Link>
      )}
    </>
  );
}
