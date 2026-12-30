import { Link, createFileRoute, notFound, useNavigate, useHydrated } from "@tanstack/react-router";
import { ArrowRight, Gift, MessageCircle, Phone, ShieldCheck, Truck } from "lucide-react";
import { PageShell } from "@/components/site-shell";
import { WatchCard } from "@/components/watch-card";
import {
  formatNumber,
  genderLabels,
  isGone,
  isScenic,
  photo,
  getModel,
  getVariant,
  models,
  shapeLabels,
  strapLabels,
} from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";
import { WARRANTY_YEARS } from "@/lib/warranty";
import { absolute, brand, breadcrumbs, canonical } from "@/lib/seo";
import { business, whatsapp } from "@/lib/business";
import { StockLine } from "@/components/stock-line";
import { outOfStock, usePrices, variantPrice, variantStock } from "@/lib/prices";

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
    const description = `${kind} دنیل سزار مدل ${model.ref} در ${model.variants.length} رنگ (${colours.slice(0, 5).join("، ")}${colours.length > 5 ? "…" : ""})، ${pick(strapLabels[model.strap], "fa")}، صفحه ${pick(shapeLabels[model.shape], "fa")}${model.archived ? " (ناموجود)" : "، با گارانتی رسمی یک‌ساله"}.`;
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
    wa: "Order on WhatsApp",
    similar: "Ask for a similar model",
    photos: "More photos",
    waSimilar: (ref: string, _code: string, dial: string, url: string) => `Hello, the Daniel Caesar ${ref} (${dial}) is out of stock. Do you have a similar model?\n${url}`,
    call: "Call",
    waText: (ref: string, code: string, dial: string, url: string) => `Hello, I would like the Daniel Caesar ${ref}, colour ${/^\d/.test(code) ? `${code} (${dial})` : dial.toLowerCase()}.\n${url}`,
    box: "Comes with box, bag and warranty card",
    aboutTitle: "About this model",
    dialIs: (d: string, f: string) => `${d} dial, ${f} case`,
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
    wa: "سفارش در واتساپ",
    similar: "پرسیدن مدل مشابه",
    photos: "عکس‌های بیشتر",
    waSimilar: (ref: string, _code: string, dial: string, url: string) => `سلام، ساعت دنیل سزار مدل ${ref} (${dial}) ناموجود است. مدل مشابه دارید؟\n${url}`,
    call: "تماس",
    waText: (ref: string, code: string, dial: string, url: string) => `سلام، ساعت دنیل سزار مدل ${ref} رنگ ${/^\d/.test(code) ? `${code} (${dial})` : dial} را می‌خواهم.\n${url}`,
    box: "همراه با جعبه، ساک و کارت گارانتی",
    aboutTitle: "درباره این مدل",
    dialIs: (d: string, f: string) => `صفحه ${d}، قاب ${f}`,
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
  const scenic = isScenic(model);
  const gone = isGone(model, variant);
  const stock = gone ? outOfStock(prices.data, locale) : variantStock(prices.data, variant, locale);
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
      ? `${kind} مدل ${model.ref} با صفحه ${pick(shapeLabels[model.shape], "fa")} و ${pick(strapLabels[model.strap], "fa")} در ${formatNumber(model.variants.length, "fa")} رنگ ${model.archived ? "عرضه شده است" : "عرضه می‌شود"}. رنگ‌های صفحه: ${dials.join("، ")}. ${model.archived ? "این مدل فعلاً ناموجود است." : `این مدل ${t.years(WARRANTY_YEARS)} دارد و به سراسر ایران ارسال می‌شود.`}`
      : `${kind} ${model.ref}: ${pick(shapeLabels[model.shape], "en").toLowerCase()} case, ${pick(strapLabels[model.strap], "en").toLowerCase()}, ${model.archived ? "made" : "available"} in ${model.variants.length} colours. Dial colours: ${dials.join(", ").toLowerCase()}. ${model.archived ? "Currently out of stock." : `${t.years(WARRANTY_YEARS)}, with shipping across Iran.`}`;

  // Prices arrive from the API after load, so Google's price data is added here (toman → rial).
  const known = model.variants
    .map((v) => variantPrice(prices.data, v))
    .filter((p): p is number => p !== undefined && p > 0);
  const levels = model.variants.flatMap((v) => variantStock(prices.data, v, locale)?.level ?? []);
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
      ...(levels.length > 0 && {
        availability: `https://schema.org/${levels.some((l) => l !== "out") ? "InStock" : "OutOfStock"}`,
      }),
      url: absolute(`/watches/${model.slug}`),
    },
  };

  const waLink = whatsapp(
    (gone ? t.waSimilar : t.waText)(model.ref, variant.code, pick(variant.dial, locale), `${absolute(`/watches/${model.slug}`)}?c=${encodeURIComponent(variant.code)}`),
  );

  const specs: [string, string][] = [
    [t.ref, model.ref],
    [t.collection, pick(genderLabels[model.gender], locale)],
    [t.shape, pick(shapeLabels[model.shape], locale)],
    [t.strap, pick(strapLabels[model.strap], locale)],
    [t.finish, pick(variant.finish, locale)],
    [t.dial, pick(variant.dial, locale)],
    ...(variant.band ? [[t.band, pick(variant.band, locale)] as [string, string]] : []),
    ...(scenic ? [] : [[t.code, variant.code] as [string, string]]),
    ...(model.archived ? [] : [[t.warranty, t.years(WARRANTY_YEARS)] as [string, string]]),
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
            <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-deep">
              <img
                key={variant.image}
                src={photo(variant.image, true)}
                alt={`${locale === "fa" ? "ساعت دنیل سزار" : "Daniel Caesar"} ${model.ref} — ${pick(variant.dial, locale)}`}
                width={720}
                height={720}
                className={`fade-in size-full ${scenic ? "object-cover" : "object-contain mix-blend-multiply"}`}
              />
            </div>
          </div>

          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <p className="text-sm text-muted-foreground">
              {pick(genderLabels[model.gender], locale)} · {pick(strapLabels[model.strap], locale)}
            </p>
            <h1 className="mt-2 font-bold text-foreground">
              <span className="block text-xl sm:text-2xl">{kind}</span>{" "}
              <span className="font-ref inline-block text-4xl sm:text-5xl">{model.ref}</span>
            </h1>
            <p className="mt-3 text-muted-foreground">
              {t.dialIs(pick(variant.dial, locale), pick(variant.finish, locale))}
              {variant.band ? ` · ${pick(variant.band, locale)}` : ""}
            </p>

            {!gone && <p className="mt-5 text-2xl font-bold sm:text-[28px] text-foreground">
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
            </p>}
            <StockLine stock={stock} className={gone ? "mt-5 text-base" : "mt-2 text-sm"} />

            <div className="mt-6">
              <p className="mb-3 text-sm font-bold text-foreground">
                {t.choose}{" "}
                <span className="font-normal text-muted-foreground">
                  ({formatNumber(model.variants.length, locale)} {t.colours}) · {scenic ? pick(variant.dial, locale) : `${t.colour} ${variant.code}`}
                </span>
              </p>
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
                {model.variants.map((v) => (
                  <button
                    key={v.code}
                    type="button"
                    onClick={() => choose(v.code)}
                    aria-label={scenic ? pick(v.dial, locale) : `${t.colour} ${v.code} — ${pick(v.dial, locale)}`}
                    aria-pressed={v.code === variant.code}
                    className={`aspect-square overflow-hidden rounded-lg border bg-surface-deep transition-colors ${v.code === variant.code ? "border-primary ring-1 ring-primary" : "border-transparent hover:border-input"}`}
                  >
                    <img src={photo(v.image)} alt="" loading="lazy" className={`size-full ${scenic ? "object-cover" : "object-contain mix-blend-multiply"}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 flex gap-3">
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-13 flex-[2] items-center justify-center gap-2 rounded-lg bg-primary px-4 font-bold text-primary-foreground transition-colors hover:bg-primary-dark"
              >
                <MessageCircle className="size-5" />
                {gone ? t.similar : t.wa}
              </a>
              <a
                href={`tel:${business.phoneIntl}`}
                className="inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-lg border border-input px-4 font-bold text-foreground transition-colors hover:border-foreground"
              >
                <Phone className="size-5" />
                <span className="lg:hidden">{t.call}</span>
                <span dir="ltr" className="whitespace-nowrap max-lg:hidden">{business.phoneDisplay[locale]}</span>
              </a>
            </div>
            {!model.archived && <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" />
                {t.years(WARRANTY_YEARS)}
              </li>
              <li className="flex items-center gap-2">
                <Truck className="size-4 text-primary" />
                {t.shipping}
              </li>
              <li className="flex items-center gap-2">
                <Gift className="size-4 text-primary" />
                {t.box}
              </li>
            </ul>}
          </div>
        </div>

        <div className="mt-14 grid gap-10 border-t border-border pt-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-xl font-bold">{t.aboutTitle}</h2>
            <p className="mt-3 leading-8 text-muted-foreground">{about}</p>
            {!model.archived && (
              <>
            <Link to="/warranty" className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold text-primary">
              <ShieldCheck className="size-5" />
              {t.activate}
            </Link>
            <figure className="mt-6 max-w-md overflow-hidden rounded-xl bg-surface-deep">
              <img src="/brand/box-and-bag.webp" alt={t.box} width={1122} height={897} loading="lazy" className="w-full" />
            </figure>
              </>
            )}
          </div>
          <div>

            <h2 className="text-xl font-bold">{t.specs}</h2>
            <dl className="mt-2 divide-y divide-border">
              {specs.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-end font-semibold text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {model.gallery && (
          <div className="mt-14">
            <h2 className="mb-5 text-xl font-bold">{t.photos}</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {model.gallery.map((src) => (
                <img
                  key={src}
                  src={photo(src, true)}
                  alt={`${locale === "fa" ? "ساعت دنیل سزار" : "Daniel Caesar"} ${model.ref}`}
                  width={1200}
                  height={1200}
                  loading="lazy"
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ))}
            </div>
          </div>
        )}

        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold">{t.more}</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 lg:grid-cols-4">
            {related.map((m) => (
              <WatchCard key={m.slug} model={m} />
            ))}
          </div>
        </section>
      </div>

      {/* On phones the price and the order button stay in reach. */}
      <div className="sticky bottom-0 z-30 mt-8 flex items-center justify-between gap-4 border-t border-border bg-background px-4 py-3 lg:hidden">
        <span className="min-w-0">
          <span className="font-ref block text-start text-sm font-bold">{model.ref}</span>
          <span className="block text-[15px] font-bold">
            {gone ? stock?.text : price !== undefined ? `${formatNumber(price, locale)} ${t.toman}` : t.price}
          </span>
        </span>
        <a
          href={waLink}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg bg-primary px-5 font-bold text-primary-foreground"
        >
          <MessageCircle className="size-5" />
          {gone ? t.similar : t.wa}
        </a>
      </div>
    </PageShell>
  );
}
