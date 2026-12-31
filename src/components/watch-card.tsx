import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { StockLine } from "@/components/stock-line";
import { outOfStock, usePrices, variantPrice, variantStock } from "@/lib/prices";
import {
  formatNumber,
  genderLabels,
  isGone,
  isScenic,
  photo,
  getVariant,
  strapLabels,
  type WatchModel,
} from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const copy = {
  en: {
    colors: "colours",
    colour: "Colour",
    choose: "Choose colour",
    price: "Price on request",
    toman: "toman",
    more: "more colours",
  },
  fa: {
    colors: "رنگ",
    colour: "رنگ",
    choose: "انتخاب رنگ",
    price: "استعلام قیمت",
    toman: "تومان",
    more: "رنگ دیگر",
  },
};

/** Colour swatch: a zoomed crop of the dial from the product photo itself, so the swatch is always the real colour. */
export function Swatch({
  image,
  label,
  selected,
  onSelect,
  dial = [0.52, 0.46],
  plain = false,
}: {
  image: string;
  label: string;
  selected: boolean;
  onSelect: () => void;
  /** Where the dial sits in the photo (0–1), so the crop is centred on it. */
  dial?: [number, number];
  /** Scene photos are shown whole instead of zoomed on the dial. */
  plain?: boolean | undefined;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={label}
      aria-pressed={selected}
      title={label}
      className={cn(
        "shrink-0 overflow-hidden rounded-full border bg-surface-deep transition-transform hover:scale-110",
        "size-7",
        selected
          ? "border-transparent ring-2 ring-primary ring-offset-2 ring-offset-background"
          : "border-border",
      )}
    >
      <img
        src={image}
        alt=""
        loading="lazy"
        className={cn("size-full object-cover", !plain && "mix-blend-multiply")}
        style={plain ? undefined : { transform: "scale(2.8)", transformOrigin: dial.map((d) => `${((2.8 * d - 0.5) / 1.8) * 100}%`).join(" ") }}
      />
    </button>
  );
}

/** Dial position in the product photos: sets show two watches, some models are photographed next to their second strap. */
const besideStrap: Record<string, [number, number]> = { "1437g": [0.66, 0.43], "1444g": [0.63, 0.45], "1458l": [0.6, 0.47] };
const dialOf = (m: WatchModel): [number, number] =>
  m.gender === "set" ? [0.33, 0.45] : (besideStrap[m.slug] ?? [0.52, 0.46]);

const SWATCHES = 4;

export function WatchCard({ model, code: initial = model.defaultCode }: { model: WatchModel; /** Colour shown first. */ code?: string | undefined }) {
  const { locale } = useLanguage();
  const t = copy[locale];
  const [code, setCode] = useState(initial);
  const variant = getVariant(model, code);
  const prices = usePrices();
  const price = variantPrice(prices.data, variant);
  const colourLabel = (c: string) => `${t.colour} ${c}`;

  const first = getVariant(model, initial);
  const swatches = [first, ...model.variants.filter((v) => v !== first)].slice(0, SWATCHES);
  const rest = model.variants.length - swatches.length;
  const kind = pick(genderLabels[model.gender], locale);

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-deep">
        <img
          key={variant.image}
          src={photo(variant.image)}
          alt={`${locale === "fa" ? "ساعت دنیل سزار" : "Daniel Caesar"} ${kind} ${model.ref} — ${pick(variant.dial, locale)}`}
          width={720}
          height={720}
          loading="lazy"
          className={cn(
            "fade-in size-full transition-transform duration-700 group-hover:scale-[1.04]",
            isScenic(model) ? "object-cover" : "object-contain p-[4%] mix-blend-multiply",
          )}
        />
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <p className="text-xs text-muted-foreground sm:text-[13px]">
          {kind} · {pick(strapLabels[model.strap], locale)}
        </p>
        <h3 className="mt-0.5 text-start text-lg font-bold text-foreground sm:text-xl">
          {/* The whole card is the link; the swatches sit above it. */}
          <Link
            to="/watches/$slug"
            params={{ slug: model.slug }}
            search={{ c: variant.code }}
            className="font-ref transition-colors after:absolute after:inset-0 group-hover:text-primary"
          >
            {model.ref}
          </Link>
        </h3>
        {!isGone(model, variant) && <p className="mt-1 text-sm font-bold text-foreground sm:text-[15px]">
          {prices.isPending ? (
            <span className="inline-block h-4 w-24 animate-pulse rounded bg-muted" aria-hidden />
          ) : price !== undefined ? (
            <>
              {formatNumber(price, locale)}{" "}
              <small className="font-normal text-muted-foreground">{t.toman}</small>
            </>
          ) : (
            <span className="font-medium text-muted-foreground">{t.price}</span>
          )}
        </p>}
        <StockLine stock={isGone(model, variant) ? outOfStock(prices.data, locale) : variantStock(prices.data, variant, locale)} className="mt-1 text-xs sm:text-[13px]" />
        <div
          className="relative z-10 mt-3 flex w-fit items-center gap-2"
          role="group"
          aria-label={`${t.choose} ${model.ref}`}
        >
          {swatches.map((v) => (
            <Swatch
              key={v.code}
              image={photo(v.image)}
              dial={dialOf(model)}
              label={isScenic(model) ? pick(v.dial, locale) : `${colourLabel(v.code)} — ${pick(v.dial, locale)}`}
              plain={isScenic(model)}
              selected={v.code === variant.code}
              onSelect={() => setCode(v.code)}
            />
          ))}
          {rest > 0 && (
            <span className="text-xs text-muted-foreground" title={`${formatNumber(rest, locale)} ${t.more}`}>
              <bdi dir="ltr">+{formatNumber(rest, locale)}</bdi>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
