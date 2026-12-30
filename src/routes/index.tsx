import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Gift, Phone, ShieldCheck, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { HeroSlider } from "@/components/hero-slider";
import { PageShell } from "@/components/site-shell";
import { WatchCard } from "@/components/watch-card";
import { business } from "@/lib/business";
import { cutouts, formatNumber, models, type Gender } from "@/lib/catalog";
import { useLanguage } from "@/lib/i18n";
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
      { title: "Shipping across Iran", body: "To every city" },
      { title: "Official warranty", body: "Activate by scanning the QR" },
      { title: "Box, bag and card", body: "With every watch" },
      { title: "Order by phone or WhatsApp", body: business.phoneDisplay.en },
    ],
    catsTitle: "Find your watch",
    allProducts: "All products",
    men: "Men's watches",
    women: "Women's watches",
    sets: "Couple sets",
    models: "models",
    colours: "colours",
    newTitle: "Latest models",
    all: "All",
    seeAll: (n: string) => `See all ${n} models`,
    setTitle: "One time, two wrists",
    setBody:
      "The 1432GL his-and-hers set in eight colours — a gift for anniversaries, engagements and the days that matter.",
    setCta: "View sets",
    boxTitle: "Ready to give",
    boxBody: "Every watch comes in a Daniel Caesar box, with a bag and its warranty card.",
    boxCta: "See the watches",
    wKicker: "Daniel Caesar warranty",
    wTitle: "Activate your watch's warranty in a minute",
    wBody: "Scan the QR code on your warranty card. Your one-year warranty starts the same day.",
    wCta: "Activate warranty",
    steps: [
      ["Scan the QR", "On the card inside the box"],
      ["Check the code", "Confirms the watch is genuine"],
      ["Register", "Warranty starts today"],
    ],
    aboutTitle: "Daniel Caesar watches",
    about: (n: string, v: string) => [
      `Daniel Caesar (دنیل سزار) is a wristwatch brand with ${n} models in ${v} colourways: men's watches on steel, silicone and fabric straps, women's watches on steel, leather and silicone, and his-and-hers sets made for gifting.`,
      "Every Daniel Caesar watch comes with an official warranty card carrying its own QR code: scanning it confirms the watch is genuine and starts the one-year warranty the same day. This is the official store and reference site for Daniel Caesar watches in Iran.",
    ],
  },
  fa: {
    benefits: [
      { title: "ارسال به سراسر ایران", body: "به همه شهرها" },
      { title: "گارانتی رسمی", body: "فعال‌سازی با اسکن QR" },
      { title: "جعبه، ساک و کارت گارانتی", body: "همراه هر ساعت" },
      { title: "سفارش با تماس یا واتساپ", body: business.phoneDisplay.fa },
    ],
    catsTitle: "ساعت خودت را پیدا کن",
    allProducts: "همه محصولات",
    men: "ساعت مردانه",
    women: "ساعت زنانه",
    sets: "ست دونفره",
    models: "مدل",
    colours: "رنگ",
    newTitle: "جدیدترین مدل‌ها",
    all: "همه",
    seeAll: (n: string) => `مشاهده هر ${n} مدل`,
    setTitle: "یک زمان، دو دست",
    setBody: "ست مردانه و زنانه 1432GL در ۸ رنگ؛ هدیه‌ای برای سالگرد، نامزدی و روزهای خاص.",
    setCta: "مشاهده ست‌ها",
    boxTitle: "آماده برای هدیه",
    boxBody: "هر ساعت در جعبه دنیل سزار، همراه با ساک و کارت گارانتی به دست شما می‌رسد.",
    boxCta: "مشاهده ساعت‌ها",
    wKicker: "گارانتی دنیل سزار",
    wTitle: "گارانتی ساعتت را در یک دقیقه فعال کن",
    wBody: "کد QR روی کارت گارانتی را اسکن کن. گارانتی یک‌ساله از همان روز شروع می‌شود.",
    wCta: "فعال‌سازی گارانتی",
    steps: [
      ["اسکن QR", "روی کارت داخل جعبه ساعت"],
      ["کنترل کد", "اصالت ساعت تأیید می‌شود"],
      ["ثبت مشخصات", "شروع گارانتی از امروز"],
    ],
    aboutTitle: "ساعت دنیل سزار",
    about: (n: string, v: string) => [
      `دنیل سزار (Daniel Caesar) برند ساعت مچی با ${n} مدل و ${v} رنگ‌بندی است: ساعت‌های مردانه با بند استیل، سیلیکونی و پارچه‌ای، ساعت‌های زنانه با بند استیل، چرمی و سیلیکونی، و ست‌های دونفره مردانه و زنانه برای هدیه.`,
      "هر ساعت دنیل سزار با کارت گارانتی رسمی و کد QR اختصاصی عرضه می‌شود؛ با اسکن کد، اصالت ساعت بررسی و گارانتی یک‌ساله از همان روز فعال می‌شود. این سایت فروشگاه و مرجع رسمی ساعت‌های دنیل سزار در ایران است.",
    ],
  },
};

const benefitIcons = [Truck, ShieldCheck, Gift, Phone];
type Tab = "all" | Gender;

function HomePage() {
  const { locale } = useLanguage();
  const t = copy[locale];
  const [tab, setTab] = useState<Tab>("all");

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
  const pool = useMemo(() => models.filter((m) => tab === "all" || m.gender === tab), [tab]);
  const shown = pool.slice(0, 8);

  const cats = [
    { g: "men" as const, label: t.men, img: cutouts.menTile },
    { g: "women" as const, label: t.women, img: cutouts.womenTile },
    { g: "set" as const, label: t.sets, img: cutouts.set2 },
  ];

  return (
    <PageShell>
      <HeroSlider />

      <section className="border-b border-border">
        <div className="mx-auto grid max-w-screen-xl grid-cols-2 gap-x-4 gap-y-6 px-4 py-7 sm:px-6 lg:grid-cols-4">
          {t.benefits.map((b, i) => {
            const Icon = benefitIcons[i]!;
            const inner = (
              <>
                <Icon className="size-6 shrink-0 text-primary sm:size-7" strokeWidth={1.5} />
                <span>
                  <strong className="block text-sm text-foreground sm:text-[15px]">
                    {b.title}
                  </strong>
                  <span className="text-xs text-muted-foreground sm:text-[13px]" dir={i === 3 ? "ltr" : undefined}>{b.body}</span>
                </span>
              </>
            );
            if (i === 3)
              return (
                <a key={b.title} href={`tel:${business.phoneIntl}`} className="flex items-center gap-3">
                  {inner}
                </a>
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

      <section className="mx-auto max-w-screen-xl px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold sm:text-[32px]">{t.catsTitle}</h2>
          </div>
          <Link
            to="/watches"
            className="inline-flex items-center gap-1 text-sm font-bold text-primary"
          >
            {t.allProducts}
            <ArrowLeft className="size-4 ltr:rotate-180" />
          </Link>
        </div>
        <div className="grid gap-3 sm:gap-5 md:grid-cols-3">
          {cats.map((c) => (
            <Link
              key={c.g}
              to="/watches"
              search={{ g: c.g }}
              className="group relative block h-40 overflow-hidden rounded-xl bg-surface-deep md:h-[400px]"
            >
              <div className="absolute inset-y-0 end-0 flex w-1/2 items-center justify-center py-3 md:inset-x-0 md:bottom-24 md:w-auto md:pb-0 md:pt-6">
                <img
                  src={c.img}
                  alt={c.label}
                  loading="lazy"
                  className="max-h-full max-w-[84%] object-contain drop-shadow-[0_14px_16px_rgba(30,10,14,.2)] transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div className="absolute inset-y-0 start-0 flex w-1/2 items-center justify-between gap-3 p-5 md:inset-y-auto md:inset-x-0 md:bottom-0 md:w-auto md:items-end md:p-6">
                <div>
                  <strong className="block text-xl font-bold text-foreground md:text-2xl">
                    {c.label}
                  </strong>
                  <span className="text-sm text-muted-foreground">{stat(c.g)}</span>
                </div>
                <span className="hidden text-primary transition-transform group-hover:-translate-x-1 md:block ltr:group-hover:translate-x-1">
                  <ArrowLeft className="size-5 ltr:rotate-180" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section
        id="models"
        className="mx-auto max-w-screen-xl scroll-mt-24 px-4 pb-6 pt-14 sm:px-6 sm:pt-20"
      >
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-border">
          <div>
            <h2 className="pb-3 text-2xl font-bold sm:text-[32px]">{t.newTitle}</h2>
          </div>
          <div role="tablist" className="-mb-px flex gap-5 overflow-x-auto sm:gap-7">
            {tabs.map((x) => {
              return (
                <button
                  key={x.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === x.key}
                  onClick={() => setTab(x.key)}
                  className={cn(
                    "min-h-11 shrink-0 border-b-2 text-sm transition-colors",
                    tab === x.key
                      ? "border-primary font-bold text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {x.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4">
          {shown.map((m) => (
            <WatchCard key={m.slug} model={m} />
          ))}
        </div>
        {pool.length > shown.length && (
          <div className="mt-10 text-center">
            <Link
              to="/watches"
              search={tab === "all" ? {} : { g: tab }}
              className="inline-flex min-h-12 items-center rounded-lg border border-foreground px-8 font-bold text-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              {t.seeAll(formatNumber(pool.length, locale))}
            </Link>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center overflow-hidden rounded-xl bg-primary text-white">
          <div className="min-w-0 flex-[1_1_420px] p-8 sm:p-12">
            <span className="font-ref text-lg text-white/85">
              1432GL
            </span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">{t.setTitle}</h2>
            <p className="mt-4 max-w-md text-base leading-8 text-white/90 sm:text-lg">
              {t.setBody}
            </p>
            <Link
              to="/watches"
              search={{ g: "set" }}
              className="mt-7 inline-flex min-h-12 items-center rounded-lg bg-white px-8 font-bold text-primary transition-colors hover:bg-primary-soft"
            >
              {t.setCta}
            </Link>
          </div>
          <div className="flex min-w-0 flex-[1_1_380px] justify-center px-6 pt-8">
            <img
              src={cutouts.setBanner}
              alt="1432GL"
              loading="lazy"
              className="w-[min(380px,88%)] drop-shadow-[0_30px_34px_rgba(60,0,10,.45)]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-screen-xl px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="grid items-center overflow-hidden rounded-xl bg-surface-deep md:grid-cols-2">
          <img
            src="/brand/box-and-bag.webp"
            alt={t.boxBody}
            width={1122}
            height={897}
            loading="lazy"
            className="size-full max-h-[440px] object-cover"
          />
          <div className="p-6 sm:p-12">
            <h2 className="text-2xl font-bold sm:text-[32px]">{t.boxTitle}</h2>
            <p className="mt-3 max-w-md leading-8 text-muted-foreground">{t.boxBody}</p>
            <Link
              to="/watches"
              className="mt-6 inline-flex min-h-12 items-center rounded-lg border border-foreground px-8 font-bold text-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              {t.boxCta}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-screen-xl px-4 pb-20 pt-10 sm:px-6">
        <div className="flex flex-wrap items-center gap-8 rounded-xl border border-border p-6 sm:p-10">
          <div className="min-w-0 flex-[1_1_340px]">
            <p className="text-sm font-bold text-primary">{t.wKicker}</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-[28px]">{t.wTitle}</h2>
            <p className="mt-3 leading-8 text-muted-foreground">{t.wBody}</p>
            <Link
              to="/warranty"
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-7 font-bold text-primary-foreground hover:bg-primary-dark"
            >
              <ShieldCheck className="size-5" />
              {t.wCta}
            </Link>
          </div>
          <ol className="grid min-w-0 flex-[1_1_520px] gap-4 sm:grid-cols-3">
            {t.steps.map(([title, body], i) => (
              <li key={title} className="border-t-2 border-primary pt-4 max-sm:flex max-sm:gap-4">
                <span className="text-2xl font-bold text-primary">
                  {formatNumber(i + 1, locale)}
                </span>
                <span>
                  <strong className="block text-[15px] text-foreground sm:mt-2">{title}</strong>
                  <span className="text-[13px] text-muted-foreground">{body}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-screen-md px-4 pb-20 text-center sm:px-6">
        <h2 className="text-2xl font-bold">{t.aboutTitle}</h2>
        {t.about(formatNumber(models.length, locale), formatNumber(models.reduce((n, m) => n + m.variants.length, 0), locale)).map((p) => (
          <p key={p.slice(0, 20)} className="mt-4 leading-8 text-muted-foreground">{p}</p>
        ))}
      </section>
    </PageShell>
  );
}
