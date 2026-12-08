import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, SearchX, ShieldOff, TimerOff } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { PageShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { api, type Gender } from "@/lib/api";
import { provinces } from "@/lib/provinces";
import { models } from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";
import { formatCode, formatDate, normalizeMobile, type WarrantyStatus } from "@/lib/warranty";

export const Route = createFileRoute("/warranty/$code")({
  head: () => ({ meta: [
    { title: "Warranty Certificate — Daniel Caesar" },
    { name: "description", content: "Digital warranty certificate for a Daniel Caesar timepiece." },
    { property: "og:title", content: "Warranty Certificate — Daniel Caesar" },
    { property: "og:description", content: "Digital warranty certificate for a Daniel Caesar timepiece." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: CertificatePage,
});

const copy = {
  en: {
    kicker: "Digital certificate", loading: "Checking…", failed: "We could not check this code right now. Please try again.",
    status: { active: "Authentic & under warranty", pending: "Authentic — ready to activate", expired: "Authentic — warranty period ended", void: "This warranty is void" },
    none: "Code not found", noneText: "Please check the code on your warranty card or contact our concierge.",
    model: "Model", finish: "Case & dial", serial: "Serial number", from: "Activated on", until: "Covered until",
    activate: "Activate your warranty", activateBody: "Register as the owner to start your one-year warranty. The year begins today.",
    name: "Full name", phone: "Mobile number", email: "Email (optional)", province: "Province", city: "City", gender: "Gender", male: "Male", female: "Female", submit: "Activate warranty", sending: "Activating…",
    done: "Your warranty is now active.", owner: "Registered mobile",
    invalid: "Please fill in your name, a valid mobile number (09xxxxxxxxx), province, city and gender.", taken: "This warranty has already been activated.", error: "Something went wrong. Please try again.",
    back: "Enter another code", contact: "Contact concierge",
  },
  fa: {
    kicker: "گواهی دیجیتال", loading: "در حال بررسی…", failed: "در حال حاضر امکان بررسی این کد نیست. لطفاً دوباره تلاش کنید.",
    status: { active: "اصل و دارای گارانتی", pending: "اصل — آماده فعال‌سازی", expired: "اصل — دوره گارانتی پایان یافته", void: "این گارانتی باطل شده است" },
    none: "کد یافت نشد", noneText: "لطفاً کد روی کارت گارانتی را بررسی کنید یا با پشتیبانی تماس بگیرید.",
    model: "مدل", finish: "قاب و صفحه", serial: "شماره سریال", from: "تاریخ فعال‌سازی", until: "اعتبار تا",
    activate: "فعال‌سازی گارانتی", activateBody: "برای آغاز گارانتی یک‌ساله، مشخصات مالک را ثبت کنید. گارانتی از تاریخ امروز شروع می‌شود.",
    name: "نام و نام خانوادگی", phone: "شماره موبایل", email: "ایمیل (اختیاری)", province: "استان", city: "شهر", gender: "جنسیت", male: "آقا", female: "خانم", submit: "فعال‌سازی گارانتی", sending: "در حال فعال‌سازی…",
    done: "گارانتی شما فعال شد.", owner: "موبایل ثبت‌شده",
    invalid: "لطفاً نام، شماره موبایل معتبر (۰۹xxxxxxxxx)، استان، شهر و جنسیت را کامل کنید.", taken: "این گارانتی پیش‌تر فعال شده است.", error: "خطایی رخ داد. لطفاً دوباره تلاش کنید.",
    back: "وارد کردن کد دیگر", contact: "تماس با پشتیبانی",
  },
};

const icons: Record<WarrantyStatus, ReactNode> = {
  active: <CheckCircle2 className="size-5 text-primary" />,
  pending: <Clock className="size-5" />,
  expired: <TimerOff className="size-5" />,
  void: <ShieldOff className="size-5" />,
};

const field = "min-h-12 rounded-full border border-input bg-background px-5 text-sm outline-none focus:border-primary";

function CertificatePage() {
  const { code } = Route.useParams();
  const { locale } = useLanguage();
  const t = copy[locale];
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["warranty", code], queryFn: () => api.lookup(code), retry: 1 });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<"done" | "invalid" | "taken" | "error" | null>(null);

  async function activate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")).trim();
    const phone = normalizeMobile(String(f.get("phone")));
    const email = String(f.get("email") ?? "").trim();
    const province = String(f.get("province") ?? "");
    const city = String(f.get("city") ?? "").trim();
    const gender = String(f.get("gender") ?? "") as Gender;
    if (name.length < 2 || !phone || (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      || !provinces.some((p) => p.fa === province) || city.length < 2 || (gender !== "male" && gender !== "female")) return setMsg("invalid");
    setBusy(true); setMsg(null);
    try {
      const result = await api.activate({ code, name, phone, email, province, city, gender });
      setMsg(result === "activated" ? "done" : result === "invalid" ? "invalid" : result === "active" ? "taken" : "error");
      await qc.invalidateQueries({ queryKey: ["warranty", code] });
    } catch {
      setMsg("error");
    } finally {
      setBusy(false);
    }
  }

  const r = q.data;
  const status = r?.status as WarrantyStatus | undefined;
  return <PageShell>
    <section className="mx-auto max-w-3xl px-5 py-20 lg:py-28">
      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">{t.kicker}</p>
      <h1 className="mt-4 font-mono text-3xl tracking-widest sm:text-4xl" dir="ltr">{formatCode(code)}</h1>
      <div aria-live="polite" className="mt-10">
        {q.isLoading && <p className="text-muted-foreground">{t.loading}</p>}
        {q.isError && <Box icon={<SearchX className="size-5" />} title={t.failed} />}
        {q.isSuccess && !r && <Box icon={<SearchX className="size-5" />} title={t.none}><p className="mt-2 text-sm text-muted-foreground">{t.noneText}</p></Box>}
        {r && status && <Box icon={icons[status]} title={t.status[status]}>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <Item k={t.model} v={r.model} ltr />
            {(() => {
              // Prefer the catalogue's translated colour names; fall back to the order's own wording.
              const barcode = r.serial.split("-")[0] ?? "";
              const v = models.flatMap((m) => m.variants).find((x) => x.barcodes.includes(barcode));
              return v
                ? <Item k={t.finish} v={[v.finish, v.dial, v.band].filter((x) => x !== undefined).map((x) => pick(x, locale)).join(" · ")} />
                : <Item k={t.finish} v={[r.case_band, r.dial].filter(Boolean).join(" · ") || "—"} ltr />;
            })()}
            <Item k={t.serial} v={r.serial} ltr />
            {r.activated_at && <Item k={t.from} v={formatDate(r.activated_at, locale)} />}
            {r.expires_at && status !== "void" && <Item k={t.until} v={formatDate(r.expires_at, locale)} />}
            {r.phone_hint && <Item k={t.owner} v={r.phone_hint} ltr />}
          </dl>
        </Box>}
        {status === "pending" && <form onSubmit={activate} className="mt-6 rounded-lg border border-border bg-surface-deep p-6">
          <h2 className="font-display text-2xl">{t.activate}</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{t.activateBody}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <input name="name" required minLength={2} maxLength={120} autoComplete="name" aria-label={t.name} placeholder={t.name} className={`${field} sm:col-span-2`} />
            <input name="phone" required type="tel" inputMode="tel" maxLength={20} dir="ltr" autoComplete="tel" aria-label={t.phone} placeholder={`${t.phone} — 09…`} className={field} />
            <input name="email" type="email" maxLength={254} dir="ltr" autoComplete="email" aria-label={t.email} placeholder={t.email} className={field} />
            <select name="province" required defaultValue="" aria-label={t.province} className={`${field} invalid:text-muted-foreground`}>
              <option value="" disabled>{t.province}</option>
              {provinces.map((p) => <option key={p.fa} value={p.fa}>{locale === "fa" ? p.fa : p.en}</option>)}
            </select>
            <input name="city" required minLength={2} maxLength={80} autoComplete="address-level2" aria-label={t.city} placeholder={t.city} className={field} />
            <fieldset className="flex flex-wrap items-center gap-x-6 gap-y-2 px-2 sm:col-span-2">
              <legend className="sr-only">{t.gender}</legend>
              <span className="text-sm text-muted-foreground" aria-hidden>{t.gender}:</span>
              {(["male", "female"] as const).map((g) => <label key={g} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="radio" name="gender" value={g} required className="size-4 accent-primary" />{t[g]}
              </label>)}
            </fieldset>
          </div>
          <Button type="submit" className="mt-4" disabled={busy}>{busy ? t.sending : t.submit}</Button>
        </form>}
        {msg && <p role={msg === "done" ? "status" : "alert"} className={`mt-4 text-sm ${msg === "done" ? "text-primary" : "text-destructive"}`}>{t[msg]}</p>}
      </div>
      <div className="mt-10 flex gap-6 text-sm"><Link to="/warranty" className="text-primary">{t.back}</Link><Link to="/contact" className="text-muted-foreground">{t.contact}</Link></div>
    </section>
  </PageShell>;
}

function Box({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return <div className="rounded-lg border border-border bg-surface-soft p-6"><p className="flex items-center gap-2 font-display text-xl">{icon}{title}</p>{children}</div>;
}
function Item({ k, v, ltr }: { k: string; v: string; ltr?: boolean }) {
  return <div><dt className="text-muted-foreground">{k}</dt><dd className="mt-1" dir={ltr ? "ltr" : undefined} style={ltr ? { unicodeBidi: "plaintext" } : undefined}>{v}</dd></div>;
}
