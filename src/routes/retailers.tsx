import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, MapPin, Phone } from "lucide-react";
import { PageShell } from "@/components/site-shell";
import { retailers } from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";
import { canonical } from "@/lib/seo";

export const Route = createFileRoute("/retailers")({
  head: () => ({ meta: [
    { title: "نمایندگی‌های فروش ساعت دنیل سزار | Daniel Caesar" },
    { name: "description", content: "فهرست نمایندگی‌ها و فروشندگان مجاز ساعت دنیل سزار (Daniel Caesar) در ایران." },
    { property: "og:title", content: "نمایندگی‌های ساعت دنیل سزار" },
    { property: "og:description", content: "فهرست نمایندگی‌ها و فروشندگان مجاز ساعت دنیل سزار در ایران." },
    ...canonical("/retailers").meta,
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ], links: canonical("/retailers").links }),
  component: RetailersPage,
});

const copy = {
  en: { kicker: "Retail network", title: "Authorised retailers", body: "Every Daniel Caesar timepiece is sold with a verified warranty only through our authorised network.", badge: "Official office", map: "Open in maps" },
  fa: { kicker: "شبکه فروش", title: "نمایندگی‌های رسمی", body: "هر ساعت دنیل سزار تنها از طریق شبکه رسمی و همراه با گارانتی معتبر عرضه می‌شود.", badge: "دفتر رسمی", map: "مشاهده روی نقشه" },
};

function RetailersPage() {
  const { locale } = useLanguage(); const t = copy[locale];
  const cities = Array.from(new Set(retailers.map((r) => pick(r.city, locale))));
  return <PageShell>
    <section className="mx-auto max-w-screen-xl px-5 py-12 lg:px-6 lg:py-16">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">{t.kicker}</p>
      <h1 className="mt-3 font-display text-3xl font-bold sm:text-[40px]">{t.title}</h1>
      <p className="mt-5 max-w-xl leading-7 text-muted-foreground">{t.body}</p>
      <div className="mt-14 space-y-14">
        {cities.map((city) => <div key={city}>
          <h2 className="border-b border-border pb-3 font-display text-2xl">{city}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {retailers.filter((r) => pick(r.city, locale) === city).map((r) => <article key={r.name.en} className="rounded-lg border border-border bg-surface-soft p-6">
              <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary"><BadgeCheck className="size-4" />{t.badge}</p>
              <h3 className="mt-3 font-display text-xl">{pick(r.name, locale)}</h3>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4 shrink-0" />{pick(r.address, locale)}</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><Phone className="size-4" /><a href={`tel:${r.tel}`} dir="ltr">{pick(r.phone, locale)}</a></p>
              <a href={`https://maps.google.com/?q=${encodeURIComponent(r.mapQuery)}`} target="_blank" rel="noreferrer" className="mt-5 inline-block text-sm font-semibold text-primary">{t.map}</a>
            </article>)}
          </div>
        </div>)}
      </div>
    </section>
  </PageShell>;
}
