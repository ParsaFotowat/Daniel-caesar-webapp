import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { usePrices, variantPrice } from "@/lib/prices";
import {
  formatNumber,
  genderLabels,
  getVariant,
  shapeLabels,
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
    view: "View",
  },
  fa: {
    colors: "رنگ",
    colour: "رنگ",
    choose: "انتخاب رنگ",
    price: "استعلام قیمت",
    toman: "تومان",
    view: "مشاهده",
  },
};

/** Colour swatch: a zoomed crop of the dial from the product photo itself, so the swatch is always the real colour. */
export function Swatch({
  image,
  label,
  selected,
  onSelect,
  size = "md",
}: {
  image: string;
  label: string;
  selected: boolean;
  onSelect: () => void;
  size?: "md" | "lg";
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
        size === "lg" ? "size-11" : "size-8",
        selected
          ? "border-transparent ring-2 ring-primary ring-offset-2 ring-offset-background"
          : "border-border",
      )}
    >
      <img
        src={image}
        alt=""
        loading="lazy"
        className="size-full scale-[2.6] object-cover mix-blend-multiply"
      />
    </button>
  );
}

export function WatchCard({ model }: { model: WatchModel }) {
  const { locale } = useLanguage();
  const t = copy[locale];
  const [code, setCode] = useState(model.defaultCode);
  const variant = getVariant(model, code);
  const prices = usePrices();
  const price = variantPrice(prices.data, variant);
  const colourLabel = (c: string) => `${t.colour} ${c}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-tint hover:shadow-[0_18px_40px_rgba(122,10,29,0.12)]">
      <Link
        to="/watches/$slug"
        params={{ slug: model.slug }}
        search={{ c: variant.code }}
        className="relative block aspect-square overflow-hidden bg-surface-deep"
      >
        <img
          key={variant.image}
          src={variant.image}
          alt={`${locale === "fa" ? "ساعت دنیل سزار" : "Daniel Caesar"} ${pick(genderLabels[model.gender], locale)} ${model.ref} — ${pick(variant.dial, locale)}`}
          width={720}
          height={720}
          loading="lazy"
          className="fade-in size-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute top-3 start-3 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
          {pick(genderLabels[model.gender], locale)}
        </span>
        <span className="absolute top-3 end-3 hidden rounded-full border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground sm:inline">
          {formatNumber(model.variants.length, locale)} {t.colors}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
          <h3 className="font-ref text-xl font-bold text-foreground sm:text-2xl">
            <Link to="/watches/$slug" params={{ slug: model.slug }} search={{ c: variant.code }}>
              {model.ref}
            </Link>
          </h3>
          <span className="text-xs font-bold text-primary sm:text-sm">
            {colourLabel(variant.code)}
          </span>
        </div>
        <p className="text-xs leading-6 text-muted-foreground sm:text-[13px]">
          {pick(shapeLabels[model.shape], locale)} · {pick(strapLabels[model.strap], locale)}
          <br />
          {pick(variant.dial, locale)}
        </p>

        <div
          className="mt-1 flex flex-wrap gap-1.5"
          role="group"
          aria-label={`${t.choose} ${model.ref}`}
        >
          {model.variants.map((v) => (
            <Swatch
              key={v.code}
              image={v.image}
              label={colourLabel(v.code)}
              selected={v.code === variant.code}
              onSelect={() => setCode(v.code)}
            />
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-sm font-extrabold text-foreground sm:text-base">
            {prices.isPending ? (
              <span className="inline-block h-4 w-20 animate-pulse rounded bg-muted" aria-hidden />
            ) : price !== undefined ? (
              <>
                {formatNumber(price, locale)}{" "}
                <small className="font-normal text-muted-foreground">{t.toman}</small>
              </>
            ) : (
              <span className="font-semibold text-muted-foreground">{t.price}</span>
            )}
          </span>
          <Link
            to="/watches/$slug"
            params={{ slug: model.slug }}
            search={{ c: variant.code }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary px-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-dark"
          >
            {t.view}
            <ArrowLeft className="size-4 ltr:rotate-180" />
          </Link>
        </div>
      </div>
    </article>
  );
}
