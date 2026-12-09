import { createFileRoute, useHydrated, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/site-shell";
import { WatchCard } from "@/components/watch-card";
import {
  formatNumber,
  genderLabels,
  models,
  shapeLabels,
  strapLabels,
  type Gender,
  type Shape,
  type Strap,
} from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { absolute, canonical } from "@/lib/seo";

const genders = ["men", "women", "set"] as const;
const strapKeys = ["steel", "leather", "silicone", "fabric"] as const;
const shapeKeys = ["round", "square", "rectangular", "cushion", "tonneau", "polygon"] as const;

type Search = { g?: Gender | undefined; strap?: Strap | undefined; shape?: Shape | undefined };

export const Route = createFileRoute("/watches/")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    g: genders.includes(s["g"] as Gender) ? (s["g"] as Gender) : undefined,
    strap: strapKeys.includes(s["strap"] as Strap) ? (s["strap"] as Strap) : undefined,
    shape: shapeKeys.includes(s["shape"] as Shape) ? (s["shape"] as Shape) : undefined,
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
    kicker: "Shop",
    title: "All watches",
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
    kicker: "فروشگاه",
    title: "همه ساعت‌ها",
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

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "min-h-10 rounded-xl border px-3.5 text-[13px] transition-colors",
        active
          ? "border-primary bg-primary-soft font-bold text-primary"
          : "border-border bg-background text-foreground hover:border-primary hover:text-primary",
      )}
    >
      {children}
    </button>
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

  const shown = models.filter(
    (m) =>
      (!search.g || m.gender === search.g) &&
      (!search.strap || m.strap === search.strap) &&
      (!search.shape || m.shape === search.shape),
  );
  const presentStraps = strapKeys.filter((k) => models.some((m) => m.strap === k));
  const presentShapes = shapeKeys.filter((k) => models.some((m) => m.shape === k));
  const filtered = Boolean(search.g || search.strap || search.shape);

  return (
    <PageShell>
      <section className="border-b border-border bg-[radial-gradient(ellipse_at_85%_0%,#FDEFF1_0%,#FFFFFF_60%)]">
        <div className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="text-sm font-bold text-primary">{t.kicker}</p>
          <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">
            {search.g ? t.titleFor(pick(genderLabels[search.g], locale)) : t.title}
          </h1>
          <p className="mt-3 max-w-xl leading-8 text-muted-foreground">{t.intro}</p>
        </div>
      </section>

      <section className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6">
        <div className="mb-8 grid gap-4 rounded-2xl border border-border bg-surface-soft p-4 sm:p-5 lg:grid-cols-3">
          <div>
            <p className="mb-2 text-xs font-bold text-muted-foreground">{t.gender}</p>
            <div className="flex flex-wrap gap-2">
              <Chip active={!search.g} onClick={() => set({ g: undefined })}>
                {t.all}
              </Chip>
              {genders.map((g) => (
                <Chip key={g} active={search.g === g} onClick={() => set({ g })}>
                  {pick(genderLabels[g], locale)}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold text-muted-foreground">{t.strap}</p>
            <div className="flex flex-wrap gap-2">
              <Chip active={!search.strap} onClick={() => set({ strap: undefined })}>
                {t.all}
              </Chip>
              {presentStraps.map((k) => (
                <Chip key={k} active={search.strap === k} onClick={() => set({ strap: k })}>
                  {pick(strapLabels[k], locale)}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold text-muted-foreground">{t.shape}</p>
            <div className="flex flex-wrap gap-2">
              <Chip active={!search.shape} onClick={() => set({ shape: undefined })}>
                {t.all}
              </Chip>
              {presentShapes.map((k) => (
                <Chip key={k} active={search.shape === k} onClick={() => set({ shape: k })}>
                  {pick(shapeLabels[k], locale)}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between gap-3 text-sm text-muted-foreground">
          <span>
            {formatNumber(shown.length, locale)} {t.count}
          </span>
          {filtered && (
            <button
              type="button"
              onClick={() => set({ g: undefined, strap: undefined, shape: undefined })}
              className="font-bold text-primary"
            >
              {t.clear}
            </button>
          )}
        </div>

        {shown.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
            {t.empty}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {shown.map((m) => (
              <WatchCard key={m.slug} model={m} />
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
