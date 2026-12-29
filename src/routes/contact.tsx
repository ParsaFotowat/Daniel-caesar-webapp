import { createFileRoute } from "@tanstack/react-router";
import { Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { business, whatsapp } from "@/lib/business";
import { useLanguage } from "@/lib/i18n";
import { canonical } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "تماس با دنیل سزار | Daniel Caesar" },
    { name: "description", content: "تماس با پشتیبانی ساعت دنیل سزار (Daniel Caesar) برای مشاوره خرید، گارانتی، خدمات پس از فروش و همکاری فروش." },
    { property: "og:title", content: "تماس با دنیل سزار" },
    { property: "og:description", content: "مشاوره خرید، گارانتی و خدمات پس از فروش ساعت دنیل سزار." },
    ...canonical("/contact").meta,
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ], links: canonical("/contact").links }),
  component: ContactPage,
});

const copy = {
  en: { kicker: "Concierge", title: "Speak with us.", body: "Book a private viewing, ask about after-care, or find the right timepiece.", name: "Name", contact: "Email or phone", topic: "Topic", topics: ["Private viewing", "After-care & warranty", "Retail partnership", "Other"], message: "Message", send: "Send message", sent: "Thank you — our concierge will reply shortly.", error: "Something went wrong. Please try again." },
  fa: { kicker: "پشتیبانی", title: "با ما در ارتباط باشید.", body: "برای بازدید خصوصی، خدمات پس از فروش یا انتخاب ساعت مناسب با ما تماس بگیرید.", name: "نام", contact: "ایمیل یا تلفن", topic: "موضوع", topics: ["بازدید خصوصی", "خدمات و گارانتی", "همکاری فروش", "سایر"], message: "پیام", send: "ارسال پیام", sent: "سپاسگزاریم — به‌زودی پاسخ می‌دهیم.", error: "خطایی رخ داد. دوباره تلاش کنید." },
};

const field = "min-h-12 w-full rounded-lg border border-input bg-surface-deep px-4 text-sm outline-none focus:border-primary";

function ContactPage() {
  const { locale } = useLanguage(); const t = copy[locale];
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setStatus("sending");
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      await api.contact({ name: String(f.get("name")).trim(), contact: String(f.get("contact")).trim(), topic: String(f.get("topic")), message: String(f.get("message")).trim() });
    } catch {
      return setStatus("error");
    }
    setStatus("sent"); form.reset();
  }
  return <PageShell>
    <section className="mx-auto grid max-w-screen-xl gap-14 px-5 py-16 lg:grid-cols-12 lg:px-10 lg:py-24">
      <div className="lg:col-span-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">{t.kicker}</p>
        <h1 className="mt-3 font-display text-3xl font-bold sm:text-[40px]">{t.title}</h1>
        <p className="mt-5 max-w-md leading-7 text-muted-foreground">{t.body}</p>
        <ul className="mt-10 space-y-4 text-sm text-muted-foreground">
          <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" />{locale === "fa" ? `${business.city.fa}، ${business.street.fa}` : `${business.street.en}, ${business.city.en}`}</li>
          <li className="flex gap-3"><Phone className="size-4 text-primary" /><a href={`tel:${business.phoneIntl}`} dir="ltr">{business.phoneDisplay[locale]}</a></li>
          <li><a href={whatsapp()} target="_blank" rel="noreferrer" className="flex gap-3"><MessageCircle className="size-4 text-primary" />{locale === "fa" ? "واتساپ" : "WhatsApp"}</a></li>
          <li className="flex gap-3"><Instagram className="size-4 text-primary" /><a href={business.instagramUrl} target="_blank" rel="noreferrer" dir="ltr">@{business.instagram}</a></li>
        </ul>
      </div>
      <form onSubmit={submit} className="space-y-4 rounded-lg border border-border bg-surface-soft p-6 sm:p-8 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs text-muted-foreground">{t.name}<input name="name" required maxLength={120} className={`${field} mt-2`} /></label>
          <label className="text-xs text-muted-foreground">{t.contact}<input name="contact" required minLength={3} maxLength={160} className={`${field} mt-2`} /></label>
        </div>
        <label className="block text-xs text-muted-foreground">{t.topic}<select name="topic" className={`${field} mt-2`}>{t.topics.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="block text-xs text-muted-foreground">{t.message}<textarea name="message" required maxLength={4000} rows={6} className={`${field} mt-2 py-3`} /></label>
        <Button type="submit" disabled={status === "sending"}>{t.send}</Button>
        <p aria-live="polite" className="text-sm text-primary">{status === "sent" ? t.sent : status === "error" ? t.error : ""}</p>
      </form>
    </section>
  </PageShell>;
}
