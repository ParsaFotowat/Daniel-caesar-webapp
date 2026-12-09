import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cutouts, formatNumber, type Gender, type Localized } from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Slide = {
  gender: Gender;
  ref: string;
  tag: Localized;
  title: [Localized, Localized];
  body: Localized;
  cta: Localized;
  main: { src: string; alt: string; height: string };
  sideA?: { src: string; alt: string };
  sideB?: { src: string; alt: string };
};

const slides: Slide[] = [
  {
    gender: "men",
    ref: "1436G",
    tag: { en: "Men's collection", fa: "کالکشن مردانه" },
    title: [
      { en: "Time in the colour of ", fa: "زمان، به رنگ " },
      { en: "strength", fa: "قدرت" },
    ],
    body: {
      en: "Cushion, square and sport cases — 1436G, 1434G and 1438G in every colour.",
      fa: "صفحه‌های کوشن، مربعی و اسپرت؛ مدل‌های 1436G، 1434G و 1438G در رنگ‌بندی کامل.",
    },
    cta: { en: "Shop men's watches", fa: "خرید ساعت مردانه" },
    main: { src: cutouts.men, alt: "1436G", height: "82%" },
    sideA: { src: cutouts.men2, alt: "1434G" },
    sideB: { src: cutouts.men3, alt: "1438G" },
  },
  {
    gender: "women",
    ref: "1470L",
    tag: { en: "Women's collection", fa: "کالکشن زنانه" },
    title: [
      { en: "Grace in ", fa: "ظرافت در " },
      { en: "every second", fa: "هر ثانیه" },
    ],
    body: {
      en: "From the leather-strap 1470L to the coloured 1452L and the rectangular 1461L.",
      fa: "از بند چرمی 1470L تا صفحه‌های رنگی 1452L و مستطیلی 1461L.",
    },
    cta: { en: "Shop women's watches", fa: "خرید ساعت زنانه" },
    main: { src: cutouts.women, alt: "1470L", height: "84%" },
    sideA: { src: cutouts.women2, alt: "1452L" },
    sideB: { src: cutouts.women3, alt: "1461L" },
  },
  {
    gender: "set",
    ref: "1432GL",
    tag: { en: "Couple set", fa: "ست دونفره" },
    title: [
      { en: "One time, ", fa: "یک زمان، " },
      { en: "two hearts", fa: "دو قلب" },
    ],
    body: {
      en: "The 1432GL his-and-hers set in eight colours — a gift for the days that matter.",
      fa: "ست مردانه و زنانه 1432GL در ۸ رنگ؛ بهترین هدیه برای روزهای خاص.",
    },
    cta: { en: "View sets", fa: "مشاهده ست‌ها" },
    main: { src: cutouts.set, alt: "1432GL", height: "74%" },
    sideA: { src: cutouts.set2, alt: "1432GL" },
  },
];

const ui = {
  en: {
    prev: "Previous slide",
    next: "Next slide",
    slide: "Slide",
    all: "View all models",
    region: "Collections",
  },
  fa: {
    prev: "اسلاید قبلی",
    next: "اسلاید بعدی",
    slide: "اسلاید",
    all: "مشاهده همه مدل‌ها",
    region: "کالکشن‌ها",
  },
};

export function HeroSlider() {
  const { locale } = useLanguage();
  const t = ui[locale];
  const [index, setIndex] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchX = useRef<number | null>(null);

  const go = useCallback((i: number) => setIndex((i + slides.length) % slides.length), []);
  const restart = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6500);
  }, []);
  useEffect(() => {
    restart();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [restart]);

  const s = slides[index]!;
  const step = (d: number) => {
    go(index + d);
    restart();
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t.region}
      className="relative overflow-hidden bg-[radial-gradient(ellipse_at_22%_55%,#FBD9DF_0%,#FDF1F3_40%,#FFFFFF_75%)] rtl:bg-[radial-gradient(ellipse_at_22%_55%,#FBD9DF_0%,#FDF1F3_40%,#FFFFFF_75%)] ltr:bg-[radial-gradient(ellipse_at_78%_55%,#FBD9DF_0%,#FDF1F3_40%,#FFFFFF_75%)]"
    >
      {/* The page's main heading is the brand itself; each slide carries its own visible h2. */}
      <h1 className="sr-only">{locale === "fa" ? "ساعت دنیل سزار — فروشگاه رسمی ساعت مچی مردانه، زنانه و ست دونفره Daniel Caesar" : "Daniel Caesar watches — official store for men's, women's and couple watches"}</h1>
      <div className="mx-auto flex max-w-screen-xl flex-wrap items-center gap-6 px-4 pb-10 pt-6 sm:px-6 lg:pb-12 lg:pt-10">
        <div key={`text-${index}`} className="min-w-0 flex-[1_1_420px] max-lg:order-2">
          <span className="reveal-up inline-block rounded-full bg-primary px-3.5 py-1.5 text-[13px] font-bold text-primary-foreground">
            {pick(s.tag, locale)}
          </span>
          <h2 className="reveal-up reveal-delay-1 mt-5 text-4xl font-extrabold leading-tight text-foreground sm:text-5xl lg:text-6xl">
            {pick(s.title[0], locale)}
            <span className="text-primary">{pick(s.title[1], locale)}</span>
          </h2>
          <p className="reveal-up reveal-delay-1 mt-4 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg">
            {pick(s.body, locale)}
          </p>
          <div className="reveal-up reveal-delay-2 mt-7 flex flex-wrap gap-3">
            <Link
              to="/watches"
              search={{ g: s.gender }}
              className="inline-flex min-h-12 items-center rounded-full bg-primary px-7 font-bold text-primary-foreground transition-colors hover:bg-primary-dark"
            >
              {pick(s.cta, locale)}
            </Link>
            <Link
              to="/watches"
              className="inline-flex min-h-12 items-center rounded-full border border-border bg-background px-7 font-bold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {t.all}
            </Link>
          </div>
        </div>

        <div
          className="flex min-w-0 flex-[1_1_420px] justify-center max-lg:order-1"
          onTouchStart={(e) => {
            touchX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchX.current == null) return;
            const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 40) step(dx > 0 === (locale === "fa") ? 1 : -1);
          }}
        >
          <div
            key={`stage-${index}`}
            className="relative aspect-square w-full max-w-[380px] lg:max-w-[560px]"
          >
            <div className="glow-pulse absolute inset-[10%] rounded-full bg-[radial-gradient(circle,rgba(200,16,46,.3),rgba(200,16,46,0)_68%)]" />
            <span
              aria-hidden="true"
              className="font-ref outline-text absolute inset-x-0 top-[3%] text-center text-[64px] font-bold leading-none sm:text-[96px] lg:text-[124px]"
            >
              {s.ref}
            </span>
            {s.sideA && (
              <div className="reveal-up reveal-delay-1 absolute bottom-[14%] left-0 z-10 h-[54%] -rotate-[10deg]">
                <img
                  src={s.sideA.src}
                  alt={s.sideA.alt}
                  className="float-slower h-full w-auto max-w-none drop-shadow-[0_18px_22px_rgba(60,10,18,.28)]"
                />
              </div>
            )}
            {s.sideB && (
              <div className="reveal-up reveal-delay-2 absolute bottom-[16%] right-0 z-10 h-[50%] rotate-[9deg]">
                <img
                  src={s.sideB.src}
                  alt={s.sideB.alt}
                  className="float-slower h-full w-auto max-w-none drop-shadow-[0_18px_22px_rgba(60,10,18,.28)]"
                />
              </div>
            )}
            <div
              className="absolute bottom-[4%] left-1/2 z-20 -translate-x-1/2"
              style={{ height: s.main.height }}
            >
              <img
                src={s.main.src}
                alt={s.main.alt}
                fetchPriority={index === 0 ? "high" : "auto"}
                className="reveal-up float-slow h-full w-auto max-w-none drop-shadow-[0_30px_34px_rgba(60,10,18,.35)]"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-[1_1_100%] items-center gap-4 max-lg:order-3">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={t.prev}
            className="grid size-12 place-items-center rounded-full border border-border bg-background text-foreground hover:border-primary"
          >
            <ChevronRight className="size-5 ltr:rotate-180" />
          </button>
          <div className="flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  go(i);
                  restart();
                }}
                aria-label={`${t.slide} ${formatNumber(i + 1, locale)}`}
                aria-current={i === index}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300",
                  i === index ? "w-9 bg-primary" : "w-2.5 bg-primary-tint",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label={t.next}
            className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary-dark"
          >
            <ChevronLeft className="size-5 ltr:rotate-180" />
          </button>
          <span className="font-ref text-sm text-muted-foreground">
            0{index + 1} / 0{slides.length}
          </span>
        </div>
      </div>
      {/* Preload the other slides' images so switching is instant. */}
      <div className="hidden" aria-hidden="true">
        {slides
          .flatMap((x) => [x.main.src, x.sideA?.src, x.sideB?.src])
          .filter(Boolean)
          .map((src) => (
            <link key={src} rel="preload" as="image" href={src} />
          ))}
      </div>
    </section>
  );
}
