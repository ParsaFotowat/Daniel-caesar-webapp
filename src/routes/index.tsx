import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Headphones, Lock, ShieldCheck, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { HeroSlider } from "@/components/hero-slider";
import { PageShell } from "@/components/site-shell";
import { WatchCard } from "@/components/watch-card";
import { cutouts, formatNumber, models, strapLabels, type Gender, type Strap } from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { canonical, organization, website } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ساعت دنیل سزار | Daniel Caesar — فروشگاه رسمی ساعت مچی" },
      {
        name: "description",
        content:
          "فروشگاه رسمی ساعت دنیل سزار (Daniel Caesar)؛ ساعت مچی مردانه، زنانه و ست دونفره در رنگ‌های متنوع، با گارانتی رسمی یک‌ساله و ارسال به سراسر ایران.",
      },
      { property: "og:title", content: "ساعت دنیل سزار | Daniel Caesar" },
      {
        property: "og:description",
        content: "ساعت مچی مردانه، زنانه و ست دونفره دنیل سزار با گارانتی رسمی.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...canonical("/").meta,
      { "script:ld+json": organization },
      { "script:ld+json": website },
    ],
    links: canonical("/").links,
  }),
  component: HomePage,
});

const copy = {
  en: {
    benefits: [
      { title: "Shipping across Iran", body: "Fast, insured delivery" },
      { title: "Official warranty", body: "Activate by scanning the QR" },
      { title: "Secure payment", body: "Trusted bank gateway" },
      { title: "Advice before you buy", body: "WhatsApp and Instagram" },
    ],
    catsKicker: "Categories",
    catsTitle: "Find your watch",
    allProducts: "All products",
    men: "Men's watches",
    women: "Women's watches",
    sets: "Couple sets",
    models: "models",
    colours: "colours",
    newKicker: "New collection",
    newTitle: "Latest models",
    all: "All",
    strap: "Strap:",
    allStraps: "All",
    empty: "No model matches this filter.",
    setTitle: "One time, two wrists",
    setBody:
      "The 1432GL his-and-hers set in eight colours — a gift for anniversaries, engagements and the days that matter.",
    setCta: "View sets",
    wKicker: "Daniel Caesar warranty",
    wTitle: "Activate your watch's warranty in a minute",
    wBody: "Scan the QR code on your warranty card. Your one-year warranty starts the same day.",
    wCta: "Activate warranty",
    steps: [
      ["Scan the QR", "On the card inside the box"],
      ["Check the code", "Confirms the watch is genuine"],
      ["Register", "Warranty starts today"],
    ],
    marquee: "MEN'S WATCHES ✦ WOMEN'S WATCHES ✦ COUPLE SETS ✦ NEW COLLECTION ✦",
    aboutTitle: "Daniel Caesar watches",
    about: (n: string, v: string) => [
      `Daniel Caesar (دنیل سزار) is a wristwatch brand with ${n} models in ${v} colourways: men's watches on steel, silicone and fabric straps, women's watches on steel, leather and silicone, and his-and-hers sets made for gifting.`,
      "Every Daniel Caesar watch comes with an official warranty card carrying its own QR code: scanning it confirms the watch is genuine and starts the one-year warranty the same day. This is the official store and reference site for Daniel Caesar watches in Iran.",
    ],
  },
  fa: {
    benefits: [
      { title: "ارسال به سراسر ایران", body: "ارسال سریع و مطمئن" },
      { title: "گارانتی رسمی", body: "فعال‌سازی با اسکن QR" },
      { title: "پرداخت امن", body: "درگاه بانکی معتبر" },
      { title: "مشاوره قبل از خرید", body: "واتساپ و اینستاگرام" },
    ],
    catsKicker: "دسته‌بندی‌ها",
    catsTitle: "ساعت خودت را پیدا کن",
    allProducts: "همه محصولات",
    men: "ساعت مردانه",
    women: "ساعت زنانه",
    sets: "ست دونفره",
    models: "مدل",
    colours: "رنگ",
    newKicker: "کالکشن جدید",
    newTitle: "جدیدترین مدل‌ها",
    all: "همه",
    strap: "جنس بند:",
    allStraps: "همه",
    empty: "مدلی با این فیلتر پیدا نشد.",
    setTitle: "یک زمان، دو دست",
    setBody: "ست مردانه و زنانه 1432GL در ۸ رنگ؛ هدیه‌ای برای سالگرد، نامزدی و روزهای خاص.",
    setCta: "مشاهده ست‌ها",
    wKicker: "گارانتی دنیل سزار",
    wTitle: "گارانتی ساعتت را در یک دقیقه فعال کن",
    wBody: "کد QR روی کارت گارانتی را اسکن کن. گارانتی یک‌ساله از همان روز شروع می‌شود.",
    wCta: "فعال‌سازی گارانتی",
    steps: [
      ["اسکن QR", "روی کارت داخل جعبه ساعت"],
      ["کنترل کد", "اصالت ساعت تأیید می‌شود"],
      ["ثبت مشخصات", "شروع گارانتی از امروز"],
    ],
    marquee: "ساعت مردانه ✦ ساعت زنانه ✦ ست دونفره ✦ کالکشن جدید ✦",
    aboutTitle: "ساعت دنیل سزار",
    about: (n: string, v: string) => [
      `دنیل سزار (Daniel Caesar) برند ساعت مچی با ${n} مدل و ${v} رنگ‌بندی است: ساعت‌های مردانه با بند استیل، سیلیکونی و پارچه‌ای، ساعت‌های زنانه با بند استیل، چرمی و سیلیکونی، و ست‌های دونفره مردانه و زنانه برای هدیه.`,
      "هر ساعت دنیل سزار با کارت گارانتی رسمی و کد QR اختصاصی عرضه می‌شود؛ با اسکن کد، اصالت ساعت بررسی و گارانتی یک‌ساله از همان روز فعال می‌شود. این سایت فروشگاه و مرجع رسمی ساعت‌های دنیل سزار در ایران است.",
    ],
  },
};

const benefitIcons = [Truck, ShieldCheck, Lock, Headphones];
type Tab = "all" | Gender;

function HomePage() {
  const { locale } = useLanguage();
  const t = copy[locale];
  const [tab, setTab] = useState<Tab>("all");
  const [strap, setStrap] = useState<"all" | Strap>("all");

  const stat = (g: Gender) => {
    const ms = models.filter((m) => m.gender === g);
    return `${formatNumber(ms.length, locale)} ${t.models} · ${formatNumber(
      ms.reduce((n, m) => n + m.variants.length, 0),
      locale,
    )} ${t.colours}`;
  };
  const tabs: { key: Tab; label: string }[] = [
    { key: "all", label: t.all },
    { key: "men", label: t.men },
    { key: "women", label: t.women },
    { key: "set", label: t.sets },
  ];
  const straps = ["all", ...Array.from(new Set(models.map((m) => m.strap)))] as ("all" | Strap)[];
  const shown = useMemo(
    () =>
      models.filter(
        (m) => (tab === "all" || m.gender === tab) && (strap === "all" || m.strap === strap),
      ),
    [tab, strap],
  );

  const cats = [
    { g: "men" as const, label: t.men, img: cutouts.menTile },
    { g: "women" as const, label: t.women, img: cutouts.womenTile },
    { g: "set" as const, label: t.sets, img: cutouts.set2 },
  ];

  return (
    <PageShell>
      <HeroSlider />

      <section className="border-y border-border">
        <div className="mx-auto grid max-w-screen-xl grid-cols-2 gap-5 px-4 py-6 sm:px-6 lg:grid-cols-4">
          {t.benefits.map((b, i) => {
            const Icon = benefitIcons[i]!;
            const inner = (
              <>
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Icon className="size-6" />
                </span>
                <span>
                  <strong className="block text-sm text-foreground sm:text-[15px]">
                    {b.title}
                  </strong>
                  <span className="text-xs text-muted-foreground sm:text-[13px]">{b.body}</span>
                </span>
              </>
            );
            return i === 1 ? (
              <Link key={b.title} to="/warranty" className="flex items-center gap-3">
                {inner}
              </Link>
            ) : (
              <div key={b.title} className="flex items-center gap-3">
                {inner}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-screen-xl px-4 pb-10 pt-16 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-primary">{t.catsKicker}</p>
            <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">{t.catsTitle}</h2>
          </div>
          <Link
            to="/watches"
            className="inline-flex items-center gap-1 text-sm font-bold text-primary"
          >
            {t.allProducts}
            <ArrowLeft className="size-4 ltr:rotate-180" />
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {cats.map((c) => (
            <Link
              key={c.g}
              to="/watches"
              search={{ g: c.g }}
              className="group relative block h-[340px] overflow-hidden rounded-3xl border border-border bg-[radial-gradient(circle_at_50%_42%,#FBD3DA_0%,#FBEFF1_48%,#F8F4F3_75%)] sm:h-[420px]"
            >
              <div className="absolute inset-x-0 top-0 bottom-24 flex items-center justify-center pt-5">
                <img
                  src={c.img}
                  alt={c.label}
                  loading="lazy"
                  className="max-h-[88%] max-w-[78%] drop-shadow-[0_22px_26px_rgba(60,10,18,.28)] transition-transform duration-700 group-hover:-rotate-2 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-6">
                <div>
                  <strong className="block text-2xl font-extrabold text-foreground">
                    {c.label}
                  </strong>
                  <span className="text-sm text-muted-foreground">{stat(c.g)}</span>
                </div>
                <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:-translate-x-1 ltr:group-hover:translate-x-1">
                  <ArrowLeft className="size-5 ltr:rotate-180" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div aria-hidden="true" className="mt-6 overflow-hidden bg-primary py-4">
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap text-xl font-extrabold text-primary-foreground sm:text-2xl">
          {[0, 1, 2, 3].map((i) => (
            <span key={i}>
              <span className="font-ref">DANIEL CAESAR</span> ✦ {t.marquee}
            </span>
          ))}
        </div>
      </div>

      <section
        id="models"
        className="mx-auto max-w-screen-xl scroll-mt-24 px-4 pb-10 pt-16 sm:px-6"
      >
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-primary">{t.newKicker}</p>
            <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">{t.newTitle}</h2>
          </div>
          <div role="tablist" className="flex flex-wrap gap-2">
            {tabs.map((x) => {
              const count =
                x.key === "all" ? models.length : models.filter((m) => m.gender === x.key).length;
              return (
                <button
                  key={x.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === x.key}
                  onClick={() => {
                    setTab(x.key);
                    setStrap("all");
                  }}
                  className={cn(
                    "min-h-11 rounded-full border px-4 text-sm transition-colors",
                    tab === x.key
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:border-primary hover:text-primary",
                  )}
                >
                  {x.label} <span className="opacity-70">({formatNumber(count, locale)})</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="mb-7 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">{t.strap}</span>
          {straps.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={strap === k}
              onClick={() => setStrap(k)}
              className={cn(
                "min-h-10 rounded-xl border px-3.5 text-[13px] transition-colors",
                strap === k
                  ? "border-primary bg-primary-soft font-bold text-primary"
                  : "border-border bg-background text-foreground hover:border-primary hover:text-primary",
              )}
            >
              {k === "all" ? t.allStraps : pick(strapLabels[k], locale)}
            </button>
          ))}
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

      <section className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center overflow-hidden rounded-[28px] bg-[radial-gradient(circle_at_25%_50%,#E0213D_0%,#C8102E_45%,#7E0A1D_100%)] text-white">
          <div className="min-w-0 flex-[1_1_420px] p-8 sm:p-12">
            <span className="font-ref inline-block rounded-full border border-white/50 px-3 py-0.5 text-[15px] tracking-[2px]">
              1432GL
            </span>
            <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">{t.setTitle}</h2>
            <p className="mt-4 max-w-md text-base leading-8 text-white/90 sm:text-lg">
              {t.setBody}
            </p>
            <Link
              to="/watches"
              search={{ g: "set" }}
              className="mt-7 inline-flex min-h-12 items-center rounded-full bg-foreground px-7 font-bold text-white transition-colors hover:bg-black"
            >
              {t.setCta}
            </Link>
          </div>
          <div className="flex min-w-0 flex-[1_1_380px] justify-center px-6 pt-8">
            <img
              src={cutouts.setBanner}
              alt="1432GL"
              loading="lazy"
              className="float-slow w-[min(400px,90%)] drop-shadow-[0_30px_34px_rgba(60,0,10,.45)]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-screen-xl px-4 pb-20 pt-10 sm:px-6">
        <div className="flex flex-wrap items-center gap-8 rounded-[28px] border border-border bg-surface-deep p-7 sm:p-10">
          <div className="min-w-0 flex-[1_1_340px]">
            <p className="text-sm font-bold text-primary">{t.wKicker}</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{t.wTitle}</h2>
            <p className="mt-3 leading-8 text-muted-foreground">{t.wBody}</p>
            <Link
              to="/warranty"
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-7 font-bold text-primary-foreground hover:bg-primary-dark"
            >
              <ShieldCheck className="size-5" />
              {t.wCta}
            </Link>
          </div>
          <ol className="grid min-w-0 flex-[1_1_520px] gap-4 sm:grid-cols-3">
            {t.steps.map(([title, body], i) => (
              <li key={title} className="rounded-2xl border border-border bg-background p-5">
                <span className="grid size-9 place-items-center rounded-full bg-primary font-extrabold text-primary-foreground">
                  {formatNumber(i + 1, locale)}
                </span>
                <strong className="mt-3 block text-[15px] text-foreground">{title}</strong>
                <span className="text-[13px] text-muted-foreground">{body}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-screen-md px-4 pb-20 text-center sm:px-6">
        <h2 className="text-2xl font-extrabold sm:text-3xl">{t.aboutTitle}</h2>
        {t.about(formatNumber(models.length, locale), formatNumber(models.reduce((n, m) => n + m.variants.length, 0), locale)).map((p) => (
          <p key={p.slice(0, 20)} className="mt-4 leading-8 text-muted-foreground">{p}</p>
        ))}
      </section>
    </PageShell>
  );
}
