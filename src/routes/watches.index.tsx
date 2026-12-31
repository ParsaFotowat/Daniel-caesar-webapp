import { createFileRoute, useHydrated, useNavigate } from "@tanstack/react-router";
import { ChevronDown, X } from "lucide-react";
import { PageShell } from "@/components/site-shell";
import { NoResult } from "@/components/search-results";
import { WatchCard } from "@/components/watch-card";
import {
  formatNumber,
  genderLabels,
  archive,
  allModels,
  models,
  shapeLabels,
  strapLabels,
  type Gender,
  type Shape,
  type Strap,
  type WatchModel,
} from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";
import { findWatches } from "@/lib/search";
import { cn } from "@/lib/utils";
import { absolute, canonical } from "@/lib/seo";

const genders = ["men", "women", "set"] as const;
const strapKeys = ["steel", "leather", "silicone", "fabric"] as const;
const shapeKeys = ["round", "square", "rectangular", "cushion", "tonneau", "polygon"] as const;

type Search = { g?: Gender | undefined; strap?: Strap | undefined; shape?: Shape | undefined; /** Search text. */ q?: string | undefined };

export const Route = createFileRoute("/watches/")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    g: genders.includes(s["g"] as Gender) ? (s["g"] as Gender) : undefined,
    strap: strapKeys.includes(s["strap"] as Strap) ? (s["strap"] as Strap) : undefined,
    shape: shapeKeys.includes(s["shape"] as Shape) ? (s["shape"] as Shape) : undefined,
    // A typed link like ?q=1436 arrives as a number.
    q: String(s["q"] ?? "").trim().slice(0, 60) || undefined,
  }),
  head: () => ({
    meta: [
      { title: "همه ساعت‌های دنیل سزار | ساعت مردانه، زنانه و ست — Daniel Caesar" },
      {
        name: "description",
        content:
          "همه مدل‌های ساعت دنیل سزار (Daniel Caesar): ساعت مچی مردانه، زنانه و ست دونفره با همه رنگ‌ها؛ فیلتر بر اساس جنس بند و شکل صفحه.",
      },
      { property: "og:title", content: "ساعت‌های دنیل سزار" },
      { property: "og:type", content: "website" },
      ...canonical("/watches").meta,
      {
        "script:ld+json": {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "ساعت‌های دنیل سزار",
          itemListElement: models.map((m, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(`/watches/${m.slug}`), name: `دنیل سزار ${m.ref}` })),
        },
      },
    ],
    links: canonical("/watches").links,
  }),
  component: WatchesPage,
});

const copy = {
  en: {
    title: "All watches",
    results: "Results for",
    clearSearch: "Clear search",
    past: "Earlier models — out of stock",
    pastIntro: "These models are not available right now. Ask us for a similar watch.",
    titleFor: (g: string) => `${g} watches`,
    intro: "Every model in every colour. Tap a colour to see it.",
    gender: "Collection",
    all: "All",
    strap: "Strap",
    shape: "Case shape",
    count: "models",
    empty: "No model matches these filters.",
    clear: "Clear filters",
  },
  fa: {
    past: "مدل‌های قبلی، ناموجود",
    pastIntro: "این مدل‌ها فعلاً در انبار نیستند. برای مدل مشابه از ما بپرسید.",
    title: "همه ساعت‌ها",
    results: "نتیجه جستجو برای",
    clearSearch: "پاک کردن جستجو",
    titleFor: (g: string) => `ساعت‌های ${g}`,
    intro: "همه مدل‌ها در همه رنگ‌ها. روی هر رنگ بزنید تا عکسش را ببینید.",
    gender: "دسته",
    all: "همه",
    strap: "جنس بند",
    shape: "شکل صفحه",
    count: "مدل",
    empty: "مدلی با این فیلترها پیدا نشد.",
    clear: "حذف فیلترها",
  },
};

function Filter<T extends string>({
  label,
  all,
  value,
  options,
  onChange,
}: {
  label: string;
  all: string;
  value: T | undefined;
  options: [T, string][];
  onChange: (v: T | undefined) => void;
}) {
  return (
    <span className="relative min-w-0 flex-1 sm:flex-none">
      <select
        aria-label={label}
        value={value ?? ""}
        onChange={(e) => onChange(options.find(([k]) => k === e.target.value)?.[0])}
        className={cn(
          "min-h-11 w-full appearance-none rounded-lg border bg-background pe-10 ps-3.5 text-sm outline-none transition-colors focus-visible:border-primary sm:w-44",
          value ? "border-foreground font-bold text-foreground" : "border-input text-foreground",
        )}
      >
        <option value="">{`${label}: ${all}`}</option>
        {options.map(([k, name]) => (
          <option key={k} value={k}>
            {name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </span>
  );
}

function WatchesPage() {
  const { locale } = useLanguage();
  const t = copy[locale];
  // The page is pre-built as static HTML without filters, so filters apply right after hydration.
  const raw = Route.useSearch();
  const search: Search = useHydrated() ? raw : {};
  const navigate = useNavigate({ from: "/watches/" });
  const set = (patch: Partial<Search>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });

  const hits = search.q ? new Map(findWatches(search.q).map((h) => [h.model, h.variant.code])) : undefined;
  const match = (m: WatchModel) =>
    (!hits || hits.has(m)) &&
    (!search.g || m.gender === search.g) &&
    (!search.strap || m.strap === search.strap) &&
    (!search.shape || m.shape === search.shape);
  const order = hits && [...hits.keys()];
  const shown = (order?.filter((m) => !m.archived) ?? models).filter(match);
  const past = archive.filter(match);
  const presentStraps = strapKeys.filter((k) => allModels.some((m) => m.strap === k));
  const presentShapes = shapeKeys.filter((k) => allModels.some((m) => m.shape === k));
  const filtered = Boolean(search.q || search.g || search.strap || search.shape);

  return (
    <PageShell>
      <section className="mx-auto max-w-screen-xl px-4 pb-16 pt-9 sm:px-6 sm:pt-12">
        <h1 className="text-3xl font-bold sm:text-[40px]">
          {search.g ? t.titleFor(pick(genderLabels[search.g], locale)) : t.title}
        </h1>
        {search.q ? (
          <p className="mt-3 flex flex-wrap items-center gap-2 text-muted-foreground">
            {t.results}
            <button
              type="button"
              onClick={() => set({ q: undefined })}
              aria-label={`${t.clearSearch}: ${search.q}`}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-surface-deep px-3 font-bold text-foreground hover:text-primary"
            >
              <bdi>{search.q}</bdi>
              <X className="size-4" />
            </button>
          </p>
        ) : (
          <p className="mt-2 max-w-xl leading-8 text-muted-foreground">{t.intro}</p>
        )}

        <div className="mt-6 flex gap-6 overflow-x-auto border-b border-border sm:gap-8" role="group" aria-label={t.gender}>
          {([undefined, ...genders] as const).map((g) => (
            <button
              key={g ?? "all"}
              type="button"
              aria-pressed={search.g === g}
              onClick={() => set({ g })}
              className={cn(
                "-mb-px min-h-12 shrink-0 border-b-2 text-[15px] transition-colors",
                search.g === g
                  ? "border-primary font-bold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {g ? pick(genderLabels[g], locale) : t.all}
            </button>
          ))}
        </div>

        <div className="mb-8 mt-5 flex flex-wrap items-center gap-3">
          <Filter
            label={t.strap}
            all={t.all}
            value={search.strap}
            options={presentStraps.map((k) => [k, pick(strapLabels[k], locale)])}
            onChange={(strap) => set({ strap })}
          />
          <Filter
            label={t.shape}
            all={t.all}
            value={search.shape}
            options={presentShapes.map((k) => [k, pick(shapeLabels[k], locale)])}
            onChange={(shape) => set({ shape })}
          />
          <span className="flex items-center gap-4 text-sm text-muted-foreground max-sm:w-full max-sm:justify-between sm:ms-auto">
            {filtered && (
              <button
                type="button"
                onClick={() => set({ q: undefined, g: undefined, strap: undefined, shape: undefined })}
                className="font-bold text-primary"
              >
                {t.clear}
              </button>
            )}
            <span>
              {formatNumber(shown.length, locale)} {t.count}
            </span>
          </span>
        </div>

        {shown.length + past.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
            {search.q ? <NoResult query={search.q} /> : t.empty}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4">
            {shown.map((m) => (
              <WatchCard key={`${m.slug}-${hits?.get(m) ?? ""}`} model={m} code={hits?.get(m)} />
            ))}
          </div>
        )}

        {past.length > 0 && (
          <div className={cn(shown.length > 0 && "mt-16 border-t border-border pt-10")}>
            <h2 className="text-2xl font-bold sm:text-[28px]">{t.past}</h2>
            <p className="mb-7 mt-2 max-w-xl leading-8 text-muted-foreground">{t.pastIntro}</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4">
              {past.map((m) => (
                <WatchCard key={`${m.slug}-${hits?.get(m) ?? ""}`} model={m} code={hits?.get(m)} />
              ))}
            </div>
          </div>
        )}
      </section>
    </PageShell>
  );
}
