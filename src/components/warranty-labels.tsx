import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CodeRow } from "@/lib/api";
import { formatCode } from "@/lib/warranty";

/**
 * QR warranty labels. Sizes are in centimetres and mean exactly what they mean in the
 * shop's FastReport barcode template (Page Options), so the same numbers work in both:
 * "roll": each printed page is one row of the roll — page width × label height, with one
 *         label per column position.
 * "sheet": the same labels side by side on A4, for an office printer.
 */
type Settings = {
  mode: "roll" | "sheet";
  page: number;        // roll / page width (cm)
  w: number; h: number; // one label (cm); h is also the page height
  positions: string;   // left edge of each column (cm), e.g. "0, 3.7, 7.5"
  code: boolean; serial: boolean; model: boolean;
  guides: boolean;     // print label outlines, for lining up a test print
  rotate: 0 | 90 | 270; // for drivers that feed the page sideways
};

// The shop's label printer, copied from FastReport: page 11 × 3.5 cm, 3 columns 3.5 cm wide at 0 / 3.7 / 7.5 cm.
const DEFAULTS: Settings = { mode: "roll", page: 11, w: 3.5, h: 3.5, positions: "0, 3.7, 7.5", code: true, serial: true, model: false, guides: false, rotate: 0 };
const KEY = "dc-label-settings-v3";

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch { /* private mode or blocked storage: use the defaults */ }
  return DEFAULTS;
}

const parsePositions = (text: string) =>
  text.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٫،]/g, (c) => (c === "٫" ? "." : ","))
    .split(/[,\s]+/).map(Number).filter((n) => Number.isFinite(n) && n >= 0).slice(0, 6);

const copy = {
  en: { mode: "Printer", roll: "Label printer (roll)", sheet: "A4 sheet", page: "Page width (cm)", width: "Label width (cm)", height: "Label height (cm)", positions: "Column positions (cm)", guides: "Print outlines (test)", reset: "Shop default (FastReport)", rotate: "Rotate (if it prints sideways)", none: "None", show: "Print on label", code: "Code", serial: "Serial", model: "Model", qr: (mm: string) => `QR size: ${mm} mm`, tooSmall: "The QR would be under 12 mm and may not scan. Use a larger label or turn off some text.", tip: "Same numbers as the FastReport template. In the print window: your label printer, paper size = page width × label height, Margins: None, Scale: 100, no headers and footers.", tooWide: "A column runs past the page width.", pdf: "Print-ready PDF (recommended)", pdfBusy: "Building PDF…", pdfTip: "The PDF has the exact label size and no browser headers: open it, press Print, choose the label printer and \"Actual size\"." },
  fa: { mode: "چاپگر", roll: "لیبل پرینتر (رول)", sheet: "کاغذ A4", page: "عرض صفحه (سانتی‌متر)", width: "عرض لیبل (سانتی‌متر)", height: "ارتفاع لیبل (سانتی‌متر)", positions: "محل ستون‌ها (سانتی‌متر)", guides: "چاپ کادر دور لیبل (برای تست)", reset: "تنظیم پیش‌فرض فروشگاه (FastReport)", rotate: "چرخش (اگر کج چاپ شد)", none: "بدون چرخش", show: "روی برچسب چاپ شود", code: "کد", serial: "سریال", model: "مدل", qr: (mm: string) => `اندازه QR: ${mm} میلی‌متر`, tooSmall: "QR کوچک‌تر از ۱۲ میلی‌متر می‌شود و ممکن است اسکن نشود. لیبل بزرگ‌تر انتخاب کنید یا بعضی متن‌ها را خاموش کنید.", tip: "در پنجره چاپ: لیبل پرینتر، سایز کاغذ ۱۱×۳.۵، Margins روی None، Scale روی 100 و حتماً تیک Headers and footers برداشته شود.", tooWide: "یکی از ستون‌ها از عرض صفحه بیرون می‌زند.", pdf: "فایل PDF آماده چاپ (پیشنهادی)", pdfBusy: "در حال ساخت PDF…", pdfTip: "PDF دقیقاً اندازه لیبل است و نوشته اضافه مرورگر ندارد: بازش کنید، Print بزنید، لیبل پرینتر را انتخاب کنید و اندازه را روی Actual size بگذارید." },
};

export function WarrantyLabels({ rows, url, describe, locale, printLabel, closeLabel, onClose }: {
  rows: CodeRow[];
  url: (code: string) => string;
  describe: (barcode: string | null) => string;
  locale: "en" | "fa";
  printLabel: string;
  closeLabel: string;
  onClose: () => void;
}) {
  const t = copy[locale];
  const [s, setS] = useState<Settings>(DEFAULTS);
  useEffect(() => setS(load()), []);
  const update = (patch: Partial<Settings>) => setS((prev) => {
    const next = { ...prev, ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
    return next;
  });

  // Label layout in millimetres. Wide labels put the text beside the QR, others under it.
  const W = s.w * 10, H = s.h * 10;
  const pad = Math.max(1.2, Math.min(W, H) * 0.06);
  const lines = [s.code, s.serial, s.model].filter(Boolean).length;
  const side = W >= H * 1.35;
  const font = Math.min(2.8, Math.max(1.6, Math.min(W, H) * 0.085));
  const textH = lines ? lines * font * 1.3 + 0.8 : 0;
  const qr = side ? H - 2 * pad : Math.min(W - 2 * pad, H - 2 * pad - textH);
  const mm = (n: number) => `${n.toFixed(2)}mm`;

  const positions = parsePositions(s.positions);
  const cols = s.mode === "roll" ? Math.max(1, positions.length) : 1;
  const overflow = s.mode === "roll" && positions.some((p) => p + s.w > s.page + 0.001);
  const PW = s.page * 10;
  const turned = s.mode === "roll" && s.rotate !== 0;
  // A rotated job prints on a tall page (label height × page width) with each row turned to fit.
  const page = s.mode === "roll" ? `@page { size: ${turned ? `${H}mm ${PW}mm` : `${PW}mm ${H}mm`}; margin: 0; }` : "@page { size: A4; margin: 8mm; }";
  // Roll mode: one row of the roll per printed page.
  const rowsOf = s.mode === "roll" ? Array.from({ length: Math.ceil(rows.length / cols) }, (_, i) => rows.slice(i * cols, i * cols + cols)) : [rows];

  const [pdfBusy, setPdfBusy] = useState(false);
  async function openPdf() {
    setPdfBusy(true);
    try {
      const { labelPdf } = await import("@/lib/label-pdf");
      const doc = labelPdf(rows, { mode: s.mode, pageW: PW, w: W, h: H, positions: positions.map((p) => p * 10), rotate: s.rotate, code: s.code, serial: s.serial, model: s.model, guides: s.guides, url, describe });
      const name = `labels-${rows[0]?.serial ?? "dc"}.pdf`;
      const tab = window.open(doc.output("bloburl").toString(), "_blank");
      if (!tab) doc.save(name); // pop-up blocked: download instead
    } finally {
      setPdfBusy(false);
    }
  }

  const num = (k: "page" | "w" | "h", label: string) => <label className="grid gap-1">{label}
    <input name={`label-${k}`} type="number" min={1} max={30} step={0.05} dir="ltr" className="min-h-10 w-24 rounded-lg border border-input bg-background px-2" value={s[k]}
      onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n) && n > 0) update({ [k]: Math.min(30, n) }); }} />
  </label>;

  const label = (w: CodeRow, left?: number) => <div key={w.id} dir="ltr"
    className={`dc-label flex overflow-hidden bg-white text-neutral-900 outline outline-1 outline-dashed ${s.guides ? "outline-neutral-600" : "outline-neutral-300 print:outline-0"} ${side ? "flex-row items-center" : "flex-col items-center justify-center"} ${left === undefined ? "flex-none" : "absolute top-0"}`}
    style={{ width: mm(W), height: mm(H), padding: mm(pad), gap: mm(side ? pad : 0.6), outlineOffset: "-0.2mm", ...(left === undefined ? {} : { left: mm(left * 10) }) }}>
    <QRCodeSVG value={url(w.code)} level="L" marginSize={0} size={256} style={{ width: mm(qr), height: mm(qr), flex: "none" }} />
    {lines > 0 && <div className={`min-w-0 leading-[1.3] ${side ? "text-left" : "w-full text-center"}`} style={{ fontSize: mm(font) }}>
      {s.code && <p className="truncate font-mono font-bold tracking-wide">{formatCode(w.code)}</p>}
      {s.serial && <p className="truncate">{w.serial}</p>}
      {s.model && <p className="truncate">{w.model} {describe(w.variant_barcode)}</p>}
    </div>}
  </div>;

  return <section className="rounded-lg border border-border bg-surface-soft p-6">
    <style>{`@media print { ${page} }`}</style>
    <div className="space-y-4 print:hidden">
      <div className="flex flex-wrap items-end gap-4 text-sm">
        <label className="grid gap-1">{t.mode}
          <select name="label-mode" className="min-h-10 rounded-lg border border-input bg-background px-3" value={s.mode} onChange={(e) => update({ mode: e.target.value as Settings["mode"] })}>
            <option value="roll">{t.roll}</option><option value="sheet">{t.sheet}</option>
          </select>
        </label>
        {s.mode === "roll" && num("page", t.page)}
        {num("w", t.width)}
        {num("h", t.height)}
        {s.mode === "roll" && <label className="grid gap-1">{t.positions}
          <input name="label-positions" dir="ltr" className="min-h-10 w-36 rounded-lg border border-input bg-background px-2" value={s.positions} onChange={(e) => update({ positions: e.target.value })} />
        </label>}
        <fieldset className="flex flex-wrap items-center gap-3"><legend className="mb-1">{t.show}</legend>
          {(["code", "serial", "model"] as const).map((k) => <label key={k} className="flex items-center gap-1.5">
            <input name={`label-${k}`} type="checkbox" className="size-4 accent-primary" checked={s[k]} onChange={(e) => update({ [k]: e.target.checked })} />{t[k]}
          </label>)}
          <label className="flex items-center gap-1.5"><input name="label-guides" type="checkbox" className="size-4 accent-primary" checked={s.guides} onChange={(e) => update({ guides: e.target.checked })} />{t.guides}</label>
        </fieldset>
        {s.mode === "roll" && <label className="grid gap-1">{t.rotate}
          <select name="label-rotate" className="min-h-10 rounded-lg border border-input bg-background px-3" value={s.rotate} onChange={(e) => update({ rotate: Number(e.target.value) as Settings["rotate"] })}>
            <option value={0}>{t.none}</option><option value={90}>90°</option><option value={270}>270°</option>
          </select>
        </label>}
        <Button variant="ghost" className="min-h-8 px-3 text-xs" onClick={() => update({ ...DEFAULTS, mode: s.mode, code: s.code, serial: s.serial, model: s.model })}>{t.reset}</Button>
      </div>
      <p className="text-sm text-muted-foreground">{t.qr(qr.toFixed(1))} · {t.tip}</p>
      {qr < 12 && <p role="alert" className="text-sm text-destructive">{t.tooSmall}</p>}
      {overflow && <p role="alert" className="text-sm text-destructive">{t.tooWide}</p>}
      <p className="text-sm text-muted-foreground">{t.pdfTip}</p>
      <div className="flex flex-wrap gap-2"><Button disabled={pdfBusy} onClick={openPdf}>{pdfBusy ? t.pdfBusy : `${t.pdf} (${rows.length})`}</Button><Button variant="outline" onClick={() => window.print()}>{printLabel}</Button><Button variant="ghost" onClick={onClose}>{closeLabel}</Button></div>
    </div>

    <div className="print-area mt-6 grid justify-start gap-3 print:mt-0 print:block" data-mode={s.mode}>
      {s.mode === "roll"
        ? rowsOf.map((row, r) => <div key={r} dir="ltr" className="dc-row relative overflow-hidden bg-neutral-100 print:bg-white" style={turned ? { width: mm(H), height: mm(PW) } : { width: mm(PW), height: mm(H) }}>
            {turned
              // Sideways feed: each label gets its own slot (label height × label width) and is turned inside it,
              // so nothing on the page is ever wider than the page (Chrome would shrink the whole print).
              ? row.map((w, i) => {
                  const P = (positions[i] ?? 0) * 10;
                  return <div key={w.id} className="absolute left-0 overflow-hidden" style={{ top: mm(s.rotate === 90 ? P : PW - P - W), width: mm(H), height: mm(W) }}>
                    <div className="absolute" style={{ left: mm((H - W) / 2), top: mm((W - H) / 2), width: mm(W), height: mm(H), transform: `rotate(${s.rotate === 90 ? 90 : -90}deg)` }}>{label(w)}</div>
                  </div>;
                })
              : row.map((w, i) => label(w, positions[i] ?? 0))}
          </div>)
        : <div dir="ltr" className="dc-row flex flex-wrap gap-3 print:gap-[2mm]">{rows.map((w) => label(w))}</div>}
    </div>
  </section>;
}
