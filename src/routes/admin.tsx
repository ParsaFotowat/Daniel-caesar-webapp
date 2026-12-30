import { StockLine } from "@/components/stock-line";
import { stockText, type StockLevel } from "@/lib/prices";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { PageShell } from "@/components/site-shell";
import { WarrantyLabels } from "@/components/warranty-labels";
import { Button } from "@/components/ui/button";
import { ApiError, api, type CodeRow, type Variant, type WarrantyRow } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { formatCode, formatDate, normalizeCode } from "@/lib/warranty";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [
    { title: "Staff Panel — Daniel Caesar" },
    { name: "description", content: "Daniel Caesar staff panel for warranty records." },
    { property: "og:title", content: "Staff Panel — Daniel Caesar" },
    { property: "og:description", content: "Daniel Caesar staff panel for warranty records." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: AdminPage,
});

const copy = {
  en: {
    title: "Staff panel", username: "Username", password: "Password", signIn: "Sign in", signingIn: "Signing in…", failed: "Could not reach the server. Please try again.", wrong: "Wrong username or password.", tooMany: "Too many attempts. Please wait 15 minutes.", notInstalled: "The warranty system is not installed yet. Open /api/install.php first.", signOut: "Sign out",
    changePw: "Change password", currentPw: "Current password", newPw: "New password (8+ characters)", savePw: "Save", pwSaved: "Password changed.", pwWrong: "The current password is wrong.", pwWeak: "The new password needs at least 8 characters.",
    stats: { total: "Codes generated", pending: "Not activated", active: "Activated", void: "Void" },
    generate: "Generate warranty codes", generateBody: "Each watch gets its own serial and secret 12-character code. Pick a model, then generate the whole order or a single colour.",
    model: "Model", variants: "colours", barcode: "Barcode", finish: "Case & band", dial: "Dial", ordered: "Ordered", generated: "Generated", qty: "Qty", make: "Generate",
    makeAll: (n: number) => `Generate the remaining ${n} for this model`, allDone: "Every ordered watch of this model has a code.", made: (n: number) => `${n} codes created.`,
    batches: "Recent batches", date: "Created", labels: "QR labels", csv: "CSV", modelCsv: "Download CSV for this model", noBatches: "No codes generated yet.",
    print: "Print", close: "Close", loadingLabels: "Preparing labels…", scan: "Scan to activate your warranty",
    search: "Find a warranty", searchHint: "Serial, code, owner name, mobile or city", customersCsv: "Download customer list (CSV)", male: "Male", female: "Female", find: "Search", all: "All statuses",
    serial: "Serial", code: "Code", status: "Status", owner: "Owner", until: "Covered until", void: "Void", voidAsk: (s: string) => `Void the warranty for ${s}? The customer will see it as void.`, none: "No matching warranties.",
    st: { pending: "Not activated", active: "Active", void: "Void" } as Record<string, string>,
    messages: "Contact messages",
  },
  fa: {
    title: "پنل کارکنان", username: "نام کاربری", password: "رمز عبور", signIn: "ورود", signingIn: "در حال ورود…", failed: "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.", wrong: "نام کاربری یا رمز عبور اشتباه است.", tooMany: "تلاش‌ها بیش از حد بود. ۱۵ دقیقه صبر کنید.", notInstalled: "سامانه گارانتی هنوز نصب نشده است. ابتدا ‎/api/install.php‎ را باز کنید.", signOut: "خروج",
    changePw: "تغییر رمز عبور", currentPw: "رمز فعلی", newPw: "رمز جدید (دست‌کم ۸ کاراکتر)", savePw: "ذخیره", pwSaved: "رمز عبور تغییر کرد.", pwWrong: "رمز فعلی اشتباه است.", pwWeak: "رمز جدید باید دست‌کم ۸ کاراکتر باشد.",
    stats: { total: "کدهای تولیدشده", pending: "فعال‌نشده", active: "فعال‌شده", void: "باطل" },
    generate: "تولید کد گارانتی", generateBody: "هر ساعت یک سریال و یک کد محرمانه ۱۲ کاراکتری می‌گیرد. مدل را انتخاب کنید و برای کل سفارش یا یک رنگ کد بسازید.",
    model: "مدل", variants: "رنگ", barcode: "بارکد", finish: "قاب و بند", dial: "صفحه", ordered: "سفارش", generated: "تولیدشده", qty: "تعداد", make: "تولید",
    makeAll: (n: number) => `تولید ${n} کد باقی‌مانده این مدل`, allDone: "همه ساعت‌های سفارش‌شده این مدل کد دارند.", made: (n: number) => `${n} کد ساخته شد.`,
    batches: "آخرین سری‌ها", date: "تاریخ", labels: "برچسب QR", csv: "CSV", modelCsv: "دریافت CSV این مدل", noBatches: "هنوز کدی تولید نشده است.",
    print: "چاپ", close: "بستن", loadingLabels: "در حال آماده‌سازی برچسب‌ها…", scan: "برای فعال‌سازی گارانتی اسکن کنید",
    search: "جستجوی گارانتی", searchHint: "سریال، کد، نام، موبایل یا شهر مالک", customersCsv: "دریافت لیست مشتریان (CSV)", male: "آقا", female: "خانم", find: "جستجو", all: "همه وضعیت‌ها",
    serial: "سریال", code: "کد", status: "وضعیت", owner: "مالک", until: "اعتبار تا", void: "ابطال", voidAsk: (s: string) => `گارانتی ${s} باطل شود؟ مشتری آن را باطل‌شده خواهد دید.`, none: "گارانتی‌ای یافت نشد.",
    st: { pending: "فعال‌نشده", active: "فعال", void: "باطل" } as Record<string, string>,
    messages: "پیام‌های تماس",
  },
};
type Copy = (typeof copy)["en"];

const field = "min-h-11 rounded-lg border border-input bg-surface-deep px-4 text-sm outline-none focus:border-primary";
const small = "min-h-8 px-3 py-1 text-xs";
const th = "p-2 text-start font-medium";
const certificateUrl = (code: string) => `${window.location.origin}/warranty/${code}`;

function AdminPage() {
  const { locale } = useLanguage();
  const t = copy[locale];
  const me = useQuery({ queryKey: ["admin-me"], queryFn: api.me, retry: false });
  return <PageShell><section className="mx-auto max-w-screen-xl px-5 py-16 lg:px-10">
    <h1 className="font-display text-4xl">{t.title}</h1>
    {me.isLoading ? null
      : me.isError ? <p role="alert" className="mt-6 text-sm text-destructive">{me.error instanceof ApiError && me.error.code === "not_installed" ? t.notInstalled : t.failed}</p>
      : me.data ? <Panel t={t} username={me.data.username} /> : <SignIn t={t} />}
  </section></PageShell>;
}

function SignIn({ t }: { t: Copy }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    setBusy(true); setMsg("");
    try {
      await api.login(String(f.get("username")).trim(), String(f.get("password")));
      await qc.invalidateQueries({ queryKey: ["admin-me"] });
    } catch (err) {
      const code = err instanceof ApiError ? err.code : "";
      setMsg(code === "wrong_password" ? t.wrong : code === "too_many_requests" ? t.tooMany : code === "not_installed" ? t.notInstalled : t.failed);
    } finally {
      setBusy(false);
    }
  }
  return <form onSubmit={submit} className="mt-8 grid max-w-sm gap-3">
    <input name="username" required dir="ltr" autoComplete="username" placeholder={t.username} aria-label={t.username} className={field} />
    <input name="password" type="password" required dir="ltr" autoComplete="current-password" placeholder={t.password} aria-label={t.password} className={field} />
    <Button type="submit" disabled={busy}>{busy ? t.signingIn : t.signIn}</Button>
    {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
  </form>;
}

function saveCsv(name: string, head: string[], rows: (string | null | undefined)[][]) {
  const lines = rows.map((r) => r.map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(","));
  const blob = new Blob(["\ufeff" + [head.join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `${name}.csv`; a.click();
  URL.revokeObjectURL(a.href);
}

/** Every activated warranty with the owner's details — opens in Excel with Persian text intact. */
function downloadCustomers(rows: WarrantyRow[], t: Copy) {
  saveCsv(`customers-${new Date().toISOString().slice(0, 10)}`,
    ["name", "mobile", "email", "province", "city", "gender", "model", "barcode", "case_band", "dial", "serial", "code", "status", "activated", "expires"],
    rows.map((w) => [w.owner_name, w.owner_phone, w.owner_email, w.owner_province, w.owner_city, w.owner_gender ? t[w.owner_gender] : "",
      w.model, w.variant_barcode, w.case_band, w.dial, w.serial, formatCode(w.code), w.status, w.activated_at?.slice(0, 10), w.expires_at?.slice(0, 10)]));
}

function downloadCsv(name: string, rows: CodeRow[]) {
  const head = ["serial", "code", "model", "barcode", "case_band", "dial", "status", "url"];
  const lines = rows.map((w) => [w.serial, formatCode(w.code), w.model, w.variant_barcode ?? "", w.case_band ?? "", w.dial ?? "", w.status, certificateUrl(w.code)]
    .map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","));
  const blob = new Blob(["\ufeff" + [head.join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `${name}.csv`; a.click();
  URL.revokeObjectURL(a.href);
}

function Panel({ t, username }: { t: Copy; username: string }) {
  const { locale } = useLanguage();
  const qc = useQueryClient();
  const variantsQ = useQuery({ queryKey: ["admin-variants"], queryFn: api.variants });
  const batches = useQuery({ queryKey: ["admin-batches"], queryFn: api.batches });
  const stats = useQuery({ queryKey: ["admin-stats"], queryFn: api.stats });
  const msgs = useQuery({ queryKey: ["admin-messages"], queryFn: api.messages });

  const variants = useMemo(() => new Map((variantsQ.data ?? []).map((v) => [v.barcode, v])), [variantsQ.data]);
  const models = useMemo(() => [...new Set((variantsQ.data ?? []).map((v) => v.model_no))].sort(), [variantsQ.data]);
  const [model, setModel] = useState("");
  const current = model || models[0] || "";
  const rows: Variant[] = (variantsQ.data ?? []).filter((v) => v.model_no === current);
  const missing = rows.reduce((n, v) => n + Math.max(0, v.qty_ordered - v.serial_seq), 0);

  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [labels, setLabels] = useState<CodeRow[] | "loading" | null>(null);
  const [search, setSearch] = useState({ term: "", status: "" });
  const found = useQuery({ queryKey: ["admin-search", search], queryFn: () => api.search(search.term, search.status) });

  // Any 401 means the session ran out: go back to the sign-in form.
  const signedOut = [variantsQ, batches, stats, msgs, found].some((q) => q.error instanceof ApiError && q.error.status === 401);
  useEffect(() => { if (signedOut) void qc.invalidateQueries({ queryKey: ["admin-me"] }); }, [signedOut, qc]);

  const refresh = () => Promise.all(["admin-variants", "admin-batches", "admin-stats", "admin-search"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
  async function run(call: () => Promise<number>) {
    setBusy(true); setNote(null);
    try { setNote({ ok: true, text: t.made(await call()) }); }
    catch (err) { setNote({ ok: false, text: err instanceof ApiError ? `${t.failed} (${err.code})` : t.failed }); }
    await refresh(); setBusy(false);
  }
  const makeAll = () => run(() => api.makeModel(current));
  const makeOne = (barcode: string, qty: number) => run(() => api.makeBatch(barcode, qty));
  async function showLabels(load: () => Promise<CodeRow[]>) {
    setLabels("loading");
    try { setLabels(await load()); } catch { setLabels(null); }
  }
  async function voidIt(w: CodeRow) {
    if (!window.confirm(t.voidAsk(w.serial))) return;
    await api.void(w.id);
    await refresh();
  }
  async function signOut() {
    await api.logout().catch(() => undefined);
    qc.removeQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("admin-") && q.queryKey[0] !== "admin-me" });
    await qc.invalidateQueries({ queryKey: ["admin-me"] });
  }
  const describe = (barcode: string | null) => { const v = barcode ? variants.get(barcode) : undefined; return v ? `${v.case_band} · ${v.dial}` : ""; };

  return <div className="mt-8 space-y-14">
    <p className="text-sm text-muted-foreground" dir="ltr">{username}</p>
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {(["total", "pending", "active", "void"] as const).map((k) => <div key={k} className="rounded-lg border border-border bg-surface-soft p-4"><dt className="text-xs text-muted-foreground">{t.stats[k]}</dt><dd className="mt-1 font-display text-3xl">{(stats.data?.[k] ?? 0).toLocaleString(locale === "fa" ? "fa-IR" : "en-US")}</dd></div>)}
    </dl>

    <section>
      <h2 className="font-display text-2xl">{t.generate}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">{t.generateBody}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">{t.model}
          <select value={current} onChange={(e) => { setModel(e.target.value); setNote(null); }} className={field} dir="ltr">{models.map((m) => <option key={m}>{m}</option>)}</select>
        </label>
        <span className="text-sm text-muted-foreground">{rows.length} {t.variants}</span>
        {missing > 0 ? <Button disabled={busy} onClick={makeAll}>{t.makeAll(missing)}</Button> : <span className="text-sm text-primary">{rows.length > 0 && t.allDone}</span>}
        {rows.some((v) => v.serial_seq > 0) && <Button variant="outline" onClick={async () => downloadCsv(`warranty-${current}`, await api.codesForModel(current))}>{t.modelCsv}</Button>}
      </div>
      {note && <p className={`mt-3 text-sm ${note.ok ? "text-primary" : "text-destructive"}`}>{note.text}</p>}
      <div className="mt-4 overflow-x-auto"><table className="w-full text-sm">
        <thead className="text-muted-foreground"><tr><th className={th}>{t.barcode}</th><th className={th}>{t.finish}</th><th className={th}>{t.dial}</th><th className={th}>{t.ordered}</th><th className={th}>{t.generated}</th><th className={th} /></tr></thead>
        <tbody>{rows.map((v) => <tr key={v.barcode} className="border-t border-border">
          <td className="p-2 font-mono" dir="ltr">{v.barcode}</td><td className="p-2" dir="ltr">{v.case_band}</td><td className="p-2" dir="ltr">{v.dial}</td><td className="p-2">{v.qty_ordered}</td><td className="p-2">{v.serial_seq}</td>
          <td className="p-2"><form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); const n = Number(new FormData(e.currentTarget).get("qty")); if (n >= 1) void makeOne(v.barcode, n); }}>
            <input key={v.serial_seq} name="qty" type="number" min={1} max={5000} defaultValue={Math.max(1, v.qty_ordered - v.serial_seq)} aria-label={t.qty} className={`${field} min-h-8 w-24 px-2`} dir="ltr" />
            <Button type="submit" variant="outline" className={small} disabled={busy}>{t.make}</Button>
          </form></td>
        </tr>)}</tbody>
      </table></div>
    </section>

    <section>
      <h2 className="font-display text-2xl">{t.batches}</h2>
      {batches.data?.length === 0 && <p className="mt-3 text-sm text-muted-foreground">{t.noBatches}</p>}
      <div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><tbody>{batches.data?.map((b) => <tr key={b.id} className="border-t border-border">
        <td className="p-2">{formatDate(b.created_at, locale)}</td><td className="p-2 font-mono" dir="ltr">{b.model_no}</td><td className="p-2" dir="ltr">{describe(b.variant_barcode)}</td><td className="p-2">{b.qty}</td>
        <td className="flex gap-2 p-2"><Button variant="outline" className={small} onClick={() => showLabels(() => api.codesForBatch(b.id))}>{t.labels}</Button><Button variant="ghost" className={small} onClick={async () => downloadCsv(`warranty-${b.variant_barcode}-${b.id}`, await api.codesForBatch(b.id))}>{t.csv}</Button></td>
      </tr>)}</tbody></table></div>
    </section>

    {labels === "loading" && <p className="text-sm text-muted-foreground">{t.loadingLabels}</p>}
    {labels && labels !== "loading" && <WarrantyLabels rows={labels} url={certificateUrl} describe={describe} locale={locale} printLabel={t.print} closeLabel={t.close} onClose={() => setLabels(null)} />}

    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl">{t.search}</h2>
        <Button variant="outline" onClick={async () => downloadCustomers(await api.customers(), t)}>{t.customersCsv}</Button>
      </div>
      <form className="mt-4 flex flex-wrap gap-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); setSearch({ term: String(f.get("term")), status: String(f.get("status")) }); }}>
        <input name="term" placeholder={t.searchHint} className={`${field} min-w-64 flex-1`} />
        <select name="status" className={field}><option value="">{t.all}</option>{["pending", "active", "void"].map((s) => <option key={s} value={s}>{t.st[s]}</option>)}</select>
        <Button type="submit">{t.find}</Button>
      </form>
      {found.data?.length === 0 && <p className="mt-4 text-sm text-muted-foreground">{t.none}</p>}
      <div className="mt-4 overflow-x-auto"><table className="w-full text-sm">
        <thead className="text-muted-foreground"><tr><th className={th}>{t.serial}</th><th className={th}>{t.code}</th><th className={th}>{t.model}</th><th className={th}>{t.status}</th><th className={th}>{t.owner}</th><th className={th}>{t.until}</th><th className={th} /></tr></thead>
        <tbody>{found.data?.map((w) => <tr key={w.id} className="border-t border-border">
          <td className="p-2 font-mono" dir="ltr">{w.serial}</td><td className="p-2 font-mono" dir="ltr">{formatCode(w.code)}</td><td className="p-2" dir="ltr">{w.model} {describe(w.variant_barcode)}</td><td className="p-2">{t.st[w.status] ?? w.status}</td>
          <td className="p-2">{w.owner_name ? <span dir="auto">{w.owner_name}<br /><span className="text-xs text-muted-foreground" dir="ltr">{[w.owner_phone, w.owner_email].filter(Boolean).join(" · ")}</span><br /><span className="text-xs text-muted-foreground">{[w.owner_gender ? t[w.owner_gender] : null, w.owner_province, w.owner_city].filter(Boolean).join(" · ")}</span></span> : "—"}</td>
          <td className="p-2">{formatDate(w.expires_at, locale)}</td>
          <td className="flex gap-2 p-2"><Button variant="outline" className={small} onClick={() => setLabels([w])}>QR</Button>{w.status !== "void" && <Button variant="ghost" className={small} onClick={() => voidIt(w)}>{t.void}</Button>}</td>
        </tr>)}</tbody>
      </table></div>
    </section>

    <section><h2 className="font-display text-2xl">{t.messages}</h2><ul className="mt-4 space-y-3">{msgs.data?.map((m) => <li key={m.id} className="rounded-lg border border-border p-4 text-sm"><p className="font-semibold">{m.name} · <span dir="ltr">{m.contact}</span> · {m.topic} · <span className="font-normal text-muted-foreground">{formatDate(m.created_at, locale)}</span></p><p className="mt-1 whitespace-pre-line text-muted-foreground">{m.message}</p></li>)}</ul></section>

    <PricesPanel />
    <StockPanel />
    <ChangePassword t={t} />
    <Button variant="outline" onClick={signOut}>{t.signOut}</Button>
  </div>;
}

function ChangePassword({ t }: { t: Copy }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      await api.changePassword(String(f.get("current")), String(f.get("next")));
      setMsg({ ok: true, text: t.pwSaved }); form.reset();
    } catch (err) {
      const code = err instanceof ApiError ? err.code : "";
      setMsg({ ok: false, text: code === "wrong_password" ? t.pwWrong : code === "weak_password" ? t.pwWeak : t.failed });
    }
  }
  return <section>
    <h2 className="font-display text-2xl">{t.changePw}</h2>
    <form onSubmit={submit} className="mt-4 flex flex-wrap gap-3">
      <input name="current" type="password" required dir="ltr" autoComplete="current-password" placeholder={t.currentPw} aria-label={t.currentPw} className={field} />
      <input name="next" type="password" required minLength={8} dir="ltr" autoComplete="new-password" placeholder={t.newPw} aria-label={t.newPw} className={field} />
      <Button type="submit" variant="outline">{t.savePw}</Button>
    </form>
    {msg && <p className={`mt-3 text-sm ${msg.ok ? "text-primary" : "text-destructive"}`}>{msg.text}</p>}
  </section>;
}

const priceCopy = {
  en: { title: "Prices from Holoo", body: "The sync program on the shop PC sends Holoo's sale price (Sel_Price) for every 2600000… barcode. The site shows it in toman with this markup.", markup: "Markup (%)", save: "Save", saved: "Saved.", count: (n: number) => `${n} prices received`, last: "Last sync", never: "never", key: "Sync key", keyNone: "No key yet: create one and put it in the sync program's settings.", keySet: "A key is set. Creating a new one stops the old key working.", newKey: "Create new key", shownOnce: "Copy this key into SyncKey in holoo-price-sync.ps1 — it is shown only once:", example: (rial: string, toman: string) => `Example: ${rial} rial in Holoo → ${toman} toman on the site` },
  fa: { title: "قیمت‌ها از هلو", body: "برنامه همگام‌سازی روی کامپیوتر فروشگاه، قیمت فروش ۱ (Sel_Price) همه کالاهای ۲۶۰۰۰۰۰… را از هلو به سایت می‌فرستد. سایت آن را با این درصد افزایش و به تومان نشان می‌دهد.", markup: "درصد افزایش", save: "ذخیره", saved: "ذخیره شد.", count: (n: number) => `${n.toLocaleString("fa-IR")} قیمت دریافت شده`, last: "آخرین همگام‌سازی", never: "هنوز انجام نشده", key: "کلید همگام‌سازی", keyNone: "هنوز کلیدی ساخته نشده: یک کلید بسازید و در تنظیمات برنامه همگام‌سازی بگذارید.", keySet: "کلید ساخته شده است. ساختن کلید جدید، کلید قبلی را از کار می‌اندازد.", newKey: "ساخت کلید جدید", shownOnce: "این کلید را در خط SyncKey فایل holoo-price-sync.ps1 بگذارید. فقط همین یک بار نمایش داده می‌شود:", example: (rial: string, toman: string) => `مثال: ${rial} ریال در هلو ← ${toman} تومان در سایت` },
};

function PricesPanel() {
  const { locale } = useLanguage();
  const t = priceCopy[locale];
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-price-settings"], queryFn: api.priceSettings });
  const [markup, setMarkup] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [key, setKey] = useState("");
  const value = markup ?? String(q.data?.markup ?? 60);
  const n = (x: number) => x.toLocaleString(locale === "fa" ? "fa-IR" : "en-US");
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try { await api.savePriceSettings(Number(value)); setNote(t.saved); setMarkup(null); await qc.invalidateQueries({ queryKey: ["admin-price-settings"] }); await qc.invalidateQueries({ queryKey: ["prices"] }); }
    catch { setNote("✕"); }
  }
  async function newKey() {
    if (q.data?.key_set && !window.confirm(t.keySet)) return;
    setKey(await api.newSyncKey());
    await qc.invalidateQueries({ queryKey: ["admin-price-settings"] });
  }
  const sample = 10_000_000;
  return <section>
    <h2 className="font-display text-2xl">{t.title}</h2>
    <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">{t.body}</p>
    <form onSubmit={save} className="mt-4 flex flex-wrap items-end gap-3">
      <label className="grid gap-1 text-sm">{t.markup}
        <input type="number" min={0} max={500} step="any" dir="ltr" value={value} onChange={(e) => setMarkup(e.target.value)} className={`${field} w-28`} />
      </label>
      <Button type="submit" variant="outline">{t.save}</Button>
      {note && <span className="text-sm text-primary">{note}</span>}
    </form>
    <p className="mt-2 text-xs text-muted-foreground">{t.example(n(sample), n(Math.round(sample * (1 + Number(value || 0) / 100) / 10)))}</p>
    <p className="mt-4 text-sm">{q.data ? t.count(q.data.count) : "…"} · {t.last}: {q.data?.last_sync ? formatDate(q.data.last_sync, locale) + " " + new Date(q.data.last_sync).toLocaleTimeString(locale === "fa" ? "fa-IR" : "en-US", { hour: "2-digit", minute: "2-digit" }) : t.never}</p>
    <div className="mt-4 rounded-lg border border-border p-4 text-sm">
      <p className="font-semibold">{t.key}</p>
      <p className="mt-1 text-muted-foreground">{q.data?.key_set ? t.keySet : t.keyNone}</p>
      <Button variant="outline" className="mt-3" onClick={newKey}>{t.newKey}</Button>
      {key && <div className="mt-3"><p className="text-muted-foreground">{t.shownOnce}</p><code className="mt-1 block select-all break-all rounded bg-muted px-3 py-2 font-mono" dir="ltr">{key}</code></div>}
    </div>
  </section>;
}

const stockCopy = {
  en: { title: "Stock and messages", body: "The sync program sends Holoo's stock with the prices. Choose the limit and what is written under each watch.", limit: "Limit (pieces)", in: (n: string) => `More than ${n}`, low: (n: string) => `1 to ${n}`, out: "None left", hint: "{n} is replaced with the real number left. Leave a box empty to show nothing. These texts appear on the Persian site; the English site has its own.", preview: "On the site", save: "Save", saved: "Saved.", failed: "Not saved. Check the number and try again.", count: (n: string) => `Stock received for ${n} items`, last: "Last sync", none: "No stock received yet: update the sync program on the shop PC. Until then nothing is written under the watches." },
  fa: { title: "موجودی و پیام‌ها", body: "برنامه همگام‌سازی، موجودی هلو را همراه قیمت‌ها می‌فرستد. اینجا مرز تعداد و نوشته زیر هر ساعت را تعیین کنید.", limit: "مرز تعداد (عدد)", in: (n: string) => `بیشتر از ${n} عدد`, low: (n: string) => `۱ تا ${n} عدد`, out: "صفر", hint: "به جای {n} تعداد واقعی باقی‌مانده نوشته می‌شود. اگر کادری را خالی بگذارید، چیزی نوشته نمی‌شود.", preview: "در سایت", save: "ذخیره", saved: "ذخیره شد.", failed: "ذخیره نشد. عدد را بررسی کنید و دوباره بزنید.", count: (n: string) => `موجودی ${n} کالا دریافت شده`, last: "آخرین همگام‌سازی", none: "هنوز موجودی دریافت نشده: برنامه همگام‌سازی روی کامپیوتر فروشگاه را به‌روز کنید. تا آن موقع زیر ساعت‌ها چیزی نوشته نمی‌شود." },
};

function StockPanel() {
  const { locale } = useLanguage();
  const t = stockCopy[locale];
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-stock-settings"], queryFn: api.stockSettings });
  const [edits, setEdits] = useState<Partial<Record<"limit" | StockLevel, string>>>({});
  const [note, setNote] = useState("");
  const value = (k: "limit" | StockLevel) => edits[k] ?? String(q.data?.[k] ?? "");
  const change = (k: "limit" | StockLevel, v: string) => { setNote(""); setEdits((e) => ({ ...e, [k]: v })); };
  const limit = Number(value("limit") || 0);
  const n = (x: number) => x.toLocaleString(locale === "fa" ? "fa-IR" : "en-US");
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await api.saveStockSettings({ limit, in: value("in"), low: value("low"), out: value("out") });
      await qc.invalidateQueries({ queryKey: ["admin-stock-settings"] });
      await qc.invalidateQueries({ queryKey: ["prices"] });
      setEdits({});
      setNote(t.saved);
    } catch { setNote(t.failed); }
  }
  const rows: [StockLevel, string, number][] = [["in", t.in(n(limit)), limit + 1], ["low", t.low(n(limit)), Math.min(3, limit)], ["out", t.out, 0]];
  return <section>
    <h2 className="font-display text-2xl">{t.title}</h2>
    <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">{t.body}</p>
    {q.data && <form onSubmit={save} className="mt-4 grid max-w-2xl gap-4">
      <label className="grid gap-1 text-sm">{t.limit}
        <input type="number" min={0} max={10000} step={1} required dir="ltr" value={value("limit")} onChange={(e) => change("limit", e.target.value)} className={`${field} w-28`} />
      </label>
      {rows.map(([k, label, sample]) => <div key={k} className="grid gap-1 text-sm">
        <label htmlFor={`stock-${k}`}>{label}</label>
        <input id={`stock-${k}`} type="text" maxLength={120} dir="rtl" value={value(k)} onChange={(e) => change(k, e.target.value)} className={`${field} w-full`} />
        {value(k).trim() && <span className="flex items-center gap-2 text-xs text-muted-foreground">{t.preview}: <StockLine stock={{ level: k, text: stockText(value(k), sample, "fa") }} /></span>}
      </div>)}
      <p className="text-xs leading-6 text-muted-foreground">{t.hint}</p>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="outline">{t.save}</Button>
        {note && <span role="status" className={`text-sm ${note === t.failed ? "text-destructive" : "text-primary"}`}>{note}</span>}
      </div>
    </form>}
    <p className="mt-4 text-sm">{!q.data ? "…" : q.data.last_sync ? `${t.count(n(q.data.count))} · ${t.last}: ${formatDate(q.data.last_sync, locale)} ${new Date(q.data.last_sync).toLocaleTimeString(locale === "fa" ? "fa-IR" : "en-US", { hour: "2-digit", minute: "2-digit" })}` : t.none}</p>
  </section>;
}
