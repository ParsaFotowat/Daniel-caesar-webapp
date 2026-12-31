import { Link } from "@tanstack/react-router";
import { Instagram, MapPin, Menu, MessageCircle, Phone, Search, ShieldCheck, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { SiteSearch } from "@/components/site-search";
import { business, officeLine, offices, whatsapp } from "@/lib/business";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const copy = {
  en: {
    topbar: "Shipping across Iran · Official warranty on every watch",
    activate: "Activate warranty",
    men: "Men's watches",
    women: "Women's watches",
    sets: "Couple sets",
    all: "All watches",
    warranty: "Warranty",
    retailers: "Retailers",
    contact: "Contact",
    search: "Search",
    menu: "Open menu",
    close: "Close menu",
    language: "Language",
    about: "Men's, women's and couple watches — wholesale and retail.",
    shop: "Shop",
    service: "Customer service",
    reach: "Contact us",
    rights: "© Daniel Caesar. All rights reserved.",
  },
  fa: {
    topbar: "ارسال به سراسر ایران · گارانتی رسمی برای هر ساعت",
    activate: "فعال‌سازی گارانتی",
    men: "ساعت مردانه",
    women: "ساعت زنانه",
    sets: "ست دونفره",
    all: "همه ساعت‌ها",
    warranty: "گارانتی",
    retailers: "نمایندگی‌ها",
    contact: "تماس با ما",
    search: "جستجو",
    menu: "باز کردن منو",
    close: "بستن منو",
    language: "زبان",
    about: "فروش عمده و تکی ساعت مچی مردانه، زنانه و ست دونفره.",
    shop: "فروشگاه",
    service: "خدمات مشتریان",
    reach: "ارتباط با ما",
    rights: "© دنیل سزار — تمام حقوق محفوظ است.",
  },
};

function LanguageSwitch({ className }: { className?: string }) {
  const { locale, setLocale } = useLanguage();
  return (
    <div
      className={cn("flex items-center", className)}
      role="group"
      aria-label={copy[locale].language}
    >
      {(["fa", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={cn(
            "min-h-9 px-2 text-[13px] font-medium transition-colors first:border-e first:border-border",
            locale === l
              ? "font-bold text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {l === "fa" ? "فا" : "EN"}
        </button>
      ))}
    </div>
  );
}

export function SiteHeader() {
  const { locale } = useLanguage();
  const t = copy[locale];
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!open && !searching) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setSearching(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, searching]);

  const links = [
    { key: "men", label: t.men, to: "/watches" as const, search: { g: "men" as const } },
    { key: "women", label: t.women, to: "/watches" as const, search: { g: "women" as const } },
    { key: "set", label: t.sets, to: "/watches" as const, search: { g: "set" as const } },
    { key: "retailers", label: t.retailers, to: "/retailers" as const },
    { key: "contact", label: t.contact, to: "/contact" as const },
  ];

  return (
    <>
      <div className="bg-primary-deep px-4 py-2 text-center text-xs text-white/90">
        {t.topbar} ·{" "}
        <Link to="/warranty" className="font-semibold underline underline-offset-4">
          {t.activate}
        </Link>
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-screen-xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="shrink-0" aria-label="Daniel Caesar">
            <img
              src="/brand/logo.png"
              alt="Daniel Caesar"
              width={205}
              height={44}
              className="h-9 w-auto sm:h-11"
            />
          </Link>

          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label={locale === "fa" ? "منوی اصلی" : "Main navigation"}
          >
            {links.map((l) => (
              <Link
                key={l.key}
                to={l.to}
                {...("search" in l ? { search: l.search } : {})}
                className="whitespace-nowrap rounded-lg px-2 py-2 text-[15px] xl:px-3 font-medium text-foreground transition-colors hover:text-primary"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSearching((v) => !v);
              }}
              aria-expanded={searching}
              aria-controls="site-search"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-[15px] font-medium transition-colors hover:text-primary"
            >
              <Search className="size-5" />
              <span className="max-sm:sr-only lg:max-xl:sr-only">{t.search}</span>
            </button>
            <LanguageSwitch className="hidden sm:flex" />
            <Link
              to="/warranty"
              className="hidden min-h-10 items-center gap-2 rounded-lg border border-primary px-4 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground md:inline-flex"
            >
              <ShieldCheck className="size-4" />
              {t.warranty}
            </Link>
            <button
              type="button"
              className="-me-2 grid size-11 place-items-center text-foreground lg:hidden"
              onClick={() => {
                setSearching(false);
                setOpen((v) => !v);
              }}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? t.close : t.menu}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>

        {searching && <SiteSearch onClose={() => setSearching(false)} />}

        {open && (
          <nav
            id="mobile-nav"
            className="border-t border-border bg-background px-4 pb-5 pt-2 shadow-lg lg:hidden"
            aria-label={locale === "fa" ? "منوی موبایل" : "Mobile navigation"}
          >
            {links.map((l) => (
              <Link
                key={l.key}
                to={l.to}
                {...("search" in l ? { search: l.search } : {})}
                onClick={() => setOpen(false)}
                className="block border-b border-border py-3.5 text-base font-medium text-foreground"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-4 flex items-center justify-between gap-3">
              <Link
                to="/warranty"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground"
              >
                <ShieldCheck className="size-4" />
                {t.activate}
              </Link>
              <LanguageSwitch />
            </div>
          </nav>
        )}
      </header>
    </>
  );
}

export function SiteFooter() {
  const { locale } = useLanguage();
  const t = copy[locale];
  const linkCls = "block py-1 text-sm text-white/80 transition-colors hover:text-white";
  return (
    <footer className="bg-primary-deep text-white">
      <div className="mx-auto grid max-w-screen-xl gap-x-6 gap-y-10 px-4 py-14 max-sm:grid-cols-2 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.6fr]">
        <div className="max-sm:col-span-2">
          <img
            src="/brand/logo-white.png"
            alt="Daniel Caesar"
            width={187}
            height={40}
            loading="lazy"
            className="h-10 w-auto"
          />
          <p className="mt-4 text-sm leading-7 text-white/80">{t.about}</p>
        </div>
        <div>
          <p className="mb-3 font-bold">{t.shop}</p>
          <Link to="/watches" search={{ g: "men" }} className={linkCls}>
            {t.men}
          </Link>
          <Link to="/watches" search={{ g: "women" }} className={linkCls}>
            {t.women}
          </Link>
          <Link to="/watches" search={{ g: "set" }} className={linkCls}>
            {t.sets}
          </Link>
          <Link to="/watches" className={linkCls}>
            {t.all}
          </Link>
        </div>
        <div>
          <p className="mb-3 font-bold">{t.service}</p>
          <Link to="/warranty" className={linkCls}>
            {t.activate}
          </Link>
          <Link to="/retailers" className={linkCls}>
            {t.retailers}
          </Link>
          <Link to="/contact" className={linkCls}>
            {t.contact}
          </Link>
        </div>
        <address className="not-italic max-sm:col-span-2">
          <p className="mb-3 font-bold">{t.reach}</p>
          <a href={`tel:${business.phoneIntl}`} className="flex items-center gap-2.5 py-1 text-sm text-white/80 hover:text-white">
            <Phone className="size-4 shrink-0" />
            <span dir="ltr">{business.phoneDisplay[locale]}</span>
          </a>
          <a href={whatsapp()} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 py-1 text-sm text-white/80 hover:text-white"><MessageCircle className="size-4 shrink-0" />{locale === "fa" ? "واتساپ" : "WhatsApp"}</a>
          <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 py-1 text-sm text-white/80 hover:text-white">
            <Instagram className="size-4 shrink-0" />
            <span dir="ltr">{business.instagram}</span>
          </a>
          {offices.map((o) => (
            <p key={o.city.en} className="flex gap-2.5 py-1 text-sm leading-7 text-white/80">
              <MapPin className="mt-1.5 size-4 shrink-0" />
              {officeLine(o, locale)}
            </p>
          ))}
        </address>
      </div>
      <p className="border-t border-white/15 px-4 py-4 text-center text-xs text-white/70">
        {t.rights}
      </p>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
