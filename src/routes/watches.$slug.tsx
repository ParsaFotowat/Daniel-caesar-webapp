import { Link, createFileRoute, notFound, useNavigate, useHydrated } from "@tanstack/react-router";
import { ArrowRight, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { PageShell } from "@/components/site-shell";
import { Swatch, WatchCard } from "@/components/watch-card";
import {
  formatNumber,
  genderLabels,
  getModel,
  getVariant,
  models,
  shapeLabels,
  strapLabels,
} from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";
import { WARRANTY_YEARS } from "@/lib/warranty";
import { absolute, brand, breadcrumbs, canonical } from "@/lib/seo";
import { usePrices, variantPrice } from "@/lib/prices";

export const Route = createFileRoute("/watches/$slug")({
  validateSearch: (s: Record<string, unknown>): { c?: string | undefined } => ({
    // A typed link like ?c=044 arrives as the number 44: restore the 3-digit colour code.
    c:
      typeof s["c"] === "string"
        ? s["c"]
        : typeof s["c"] === "number"
          ? String(s["c"]).padStart(3, "0")
          : undefined,
  }),
  loader: ({ params }) => {
    const model = getModel(params.slug);
    if (!model) throw notFound();
    return { slug: model.slug };
  },
  head: ({ loaderData }) => {
    const model = loaderData ? getModel(loaderData.slug) : undefined;
    if (!model) return { meta: [{ title: "ساعت دنیل سزار" }] };
    const kind = model.gender === "set" ? "ست ساعت دونفره" : `ساعت ${pick(genderLabels[model.gender], "fa")}`;
    const title = `${kind} دنیل سزار ${model.ref} | Daniel Caesar`;
    const colours = model.variants.map((v) => pick(v.dial, "fa")).filter((c, i, all) => all.indexOf(c) === i);
    const description = `${kind} دنیل سزار مدل ${model.ref} در ${model.variants.length} رنگ (${colours.slice(0, 5).join("، ")}…)، ${pick(strapLabels[model.strap], "fa")}، صفحه ${pick(shapeLabels[model.shape], "fa")}، با گارانتی رسمی یک‌ساله.`;
    const path = `/watches/${model.slug}`;
    const product = {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${absolute(path)}#product`,
      name: `${kind} دنیل سزار ${model.ref}`,
      alternateName: `Daniel Caesar ${model.ref}`,
      sku: model.ref,
      mpn: model.ref,
      url: absolute(path),
      image: model.variants.slice(0, 8).map((v) => absolute(v.image)),
      description,
      brand,
      color: colours.join("، "),
      category: model.gender === "set" ? "ست ساعت مچی" : `ساعت مچی ${pick(genderLabels[model.gender], "fa")}`,
    };
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: absolute(getVariant(model).image) },
        { property: "og:type", content: "product" },
        ...canonical(path).meta,
        { "script:ld+json": product },
        { "script:ld+json": breadcrumbs([["دنیل سزار", "/"], ["همه ساعت‌ها", "/watches"], [`${model.ref}`, path]]) },
      ],
      links: canonical(path).links,
    };
  },
  component: WatchDetail,
});

const copy = {
  en: {
    back: "All watches",
    colour: "Colour",
    colours: "colours",
    choose: "Choose a colour",
    specs: "Specifications",
    ref: "Reference",
    collection: "Collection",
    shape: "Case shape",
    strap: "Strap",
    finish: "Case finish",
    dial: "Dial",
    band: "Band",
    code: "Colour code",
    warranty: "Warranty",
    years: (n: number) => `${n}-year official warranty`,
    price: "Price on request",
    toman: "toman",
    ask: "Ask about this watch",
    shipping: "Shipping across Iran",
    activate: "Activate warranty",
    more: "You may also like",
  },
  fa: {
    back: "همه ساعت‌ها",
    colour: "رنگ",
    colours: "رنگ",
    choose: "انتخاب رنگ",
    specs: "مشخصات",
    ref: "رفرانس",
    collection: "دسته",
    shape: "شکل صفحه",
    strap: "نوع بند",
    finish: "رنگ قاب",
    dial: "رنگ صفحه",
    band: "بند",
    code: "کد رنگ",
    warranty: "گارانتی",
    years: (n: number) => `${n === 1 ? "یک" : n} سال گارانتی رسمی`,
    price: "استعلام قیمت",
    toman: "تومان",
    ask: "سؤال درباره این ساعت",
    shipping: "ارسال به سراسر ایران",
    activate: "فعال‌سازی گارانتی",
    more: "مدل‌های دیگر",
  },
};

function WatchDetail() {
  const { slug } = Route.useLoaderData();
  // Pre-built HTML shows the default colour; the colour from the link applies right after hydration.
  const { c: linked } = Route.useSearch();
  const c = useHydrated() ? linked : undefined;
  const navigate = useNavigate({ from: "/watches/$slug" });
  const { locale } = useLanguage();
  const t = copy[locale];
  const model = getModel(slug)!;
  const variant = getVariant(model, c);
  const prices = usePrices();
  const price = variantPrice(prices.data, variant);
  const choose = (code: string) =>
    navigate({ search: { c: code }, replace: true, resetScroll: false });
  const related = models
    .filter((m) => m.slug !== model.slug && m.gender === model.gender)
    .concat(models.filter((m) => m.gender !== model.gender))
    .slice(0, 4);

  const kind =
    locale === "fa"
      ? `${model.gender === "set" ? "ست ساعت دونفره" : `ساعت ${pick(genderLabels[model.gender], "fa")}`} دنیل سزار`
      : `Daniel Caesar ${model.gender === "set" ? "couple set" : model.gender === "men" ? "men's watch" : "women's watch"}`;
  const dials = [...new Set(model.variants.map((v) => pick(v.dial, locale)))];
  const about =
    locale === "fa"
      ? `${kind} مدل ${model.ref} با صفحه ${pick(shapeLabels[model.shape], "fa")} و ${pick(strapLabels[model.strap], "fa")} در ${formatNumber(model.variants.length, "fa")} رنگ عرضه می‌شود. رنگ‌های صفحه: ${dials.join("، ")}. این مدل ${t.years(WARRANTY_YEARS)} دارد و به سراسر ایران ارسال می‌شود.`
      : `${kind} ${model.ref}: ${pick(shapeLabels[model.shape], "en").toLowerCase()} case, ${pick(strapLabels[model.strap], "en").toLowerCase()}, available in ${model.variants.length} colours. Dial colours: ${dials.join(", ").toLowerCase()}. ${t.years(WARRANTY_YEARS)}, with shipping across Iran.`;

  // Prices arrive from the API after load, so Google's price data is added here (toman → rial).
  const known = model.variants
    .map((v) => variantPrice(prices.data, v))
    .filter((p): p is number => p !== undefined && p > 0);
  const offers = known.length > 0 && {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${absolute(`/watches/${model.slug}`)}#product`,
    name: kind + " " + model.ref,
    sku: model.ref,
    image: absolute(getVariant(model).image),
    brand,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "IRR",
      lowPrice: Math.min(...known) * 10,
      highPrice: Math.max(...known) * 10,
      offerCount: known.length,
      url: absolute(`/watches/${model.slug}`),
    },
  };

  const specs: [string, string][] = [
    [t.ref, model.ref],
    [t.collection, pick(genderLabels[model.gender], locale)],
    [t.shape, pick(shapeLabels[model.shape], locale)],
    [t.strap, pick(strapLabels[model.strap], locale)],
    [t.finish, pick(variant.finish, locale)],
    [t.dial, pick(variant.dial, locale)],
    ...(variant.band ? [[t.band, pick(variant.band, locale)] as [string, string]] : []),
    [t.code, variant.code],
    [t.warranty, t.years(WARRANTY_YEARS)],
  ];

  return (
    <PageShell>
      {offers && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(offers) }} />
      )}
      <div className="mx-auto max-w-screen-xl px-4 py-6 sm:px-6 sm:py-10">
        <Link
          to="/watches"
          search={{ g: model.gender }}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowRight className="size-4 ltr:rotate-180" />
          {t.back}
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-surface-deep">
              <img
                key={variant.image}
                src={variant.image}
                alt={`${locale === "fa" ? "ساعت دنیل سزار" : "Daniel Caesar"} ${model.ref} — ${pick(variant.dial, locale)}`}
                width={720}
                height={720}
                className="fade-in size-full object-contain mix-blend-multiply"
              />
              <span className="absolute top-4 start-4 rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">
                {pick(genderLabels[model.gender], locale)}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-8">
              {model.variants.map((v) => (
                <button
                  key={v.code}
                  type="button"
                  onClick={() => choose(v.code)}
                  aria-label={`${t.colour} ${v.code}`}
                  aria-pressed={v.code === variant.code}
                  className={`aspect-square overflow-hidden rounded-xl border bg-surface-deep transition ${v.code === variant.code ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary"}`}
                >
                  <img
                    src={v.image}
                    alt=""
                    loading="lazy"
                    className="size-full object-contain mix-blend-multiply"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <p className="text-sm font-bold text-primary">
              {pick(genderLabels[model.gender], locale)} · {pick(strapLabels[model.strap], locale)}
            </p>
            <h1 className="mt-2 font-bold text-foreground">
              <span className="block text-xl sm:text-2xl">{kind}</span>{" "}
              <span className="font-ref inline-block text-5xl sm:text-6xl">{model.ref}</span>
            </h1>
            <p className="mt-3 text-muted-foreground">
              {pick(variant.dial, locale)} · {pick(variant.finish, locale)}
              {variant.band ? ` · ${pick(variant.band, locale)}` : ""}
            </p>

            <p className="mt-6 text-2xl font-extrabold text-foreground">
              {prices.isPending ? (
                <span className="inline-block h-7 w-40 animate-pulse rounded bg-muted" aria-hidden />
              ) : price !== undefined ? (
                <>
                  {formatNumber(price, locale)}{" "}
                  <small className="text-base font-normal text-muted-foreground">{t.toman}</small>
                </>
              ) : (
                <span className="text-xl text-muted-foreground">{t.price}</span>
              )}
            </p>

            <div className="mt-6">
              <p className="mb-3 text-sm font-bold text-foreground">
                {t.choose}{" "}
                <span className="font-normal text-muted-foreground">
                  ({formatNumber(model.variants.length, locale)} {t.colours}) · {t.colour}{" "}
                  {variant.code}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                {model.variants.map((v) => (
                  <Swatch
                    key={v.code}
                    size="lg"
                    image={v.image}
                    label={`${t.colour} ${v.code}`}
                    selected={v.code === variant.code}
                    onSelect={() => choose(v.code)}
                  />
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-dark"
              >
                <MessageCircle className="size-5" />
                {t.ask}
              </Link>
              <Link
                to="/warranty"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border px-6 font-bold text-foreground hover:border-primary hover:text-primary"
              >
                <ShieldCheck className="size-5" />
                {t.activate}
              </Link>
            </div>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" />
                {t.years(WARRANTY_YEARS)}
              </li>
              <li className="flex items-center gap-2">
                <Truck className="size-4 text-primary" />
                {t.shipping}
              </li>
            </ul>

            <p className="mt-8 leading-8 text-muted-foreground">{about}</p>

            <h2 className="mt-10 text-lg font-extrabold">{t.specs}</h2>
            <dl className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border">
              {specs.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-end font-semibold text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-extrabold">{t.more}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((m) => (
              <WatchCard key={m.slug} model={m} />
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
