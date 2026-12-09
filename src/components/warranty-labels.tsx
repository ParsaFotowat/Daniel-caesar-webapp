import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CodeRow } from "@/lib/api";
import { formatCode } from "@/lib/warranty";

/**
 * QR warranty labels sized in millimetres.
 * "roll": label printer. Each printed page is one row of the roll (e.g. 3 labels across a 100 mm roll).
 * "sheet": the same labels side by side on A4, for an office printer.
 */
type Settings = {
  mode: "roll" | "sheet";
  w: number; h: number;           // one label
  roll: number; cols: number; gap: number; // roll width, labels across, gap between them
  code: boolean; serial: boolean; model: boolean;
  guides: boolean;                // print label outlines, for lining up a test print
};

// The shop's roll: 100 mm wide, 3 labels across, each 30 mm wide × 40 mm tall.
const DEFAULTS: Settings = { mode: "roll", w: 30, h: 40, roll: 100, cols: 3, gap: 3, code: true, serial: true, model: false, guides: false };
const KEY = "dc-label-settings-v2";

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch { /* private mode or blocked storage: use the defaults */ }
  return DEFAULTS;
}

const copy = {
  en: { mode: "Printer", roll: "Label printer (roll)", sheet: "A4 sheet", width: "Label width (mm)", height: "Label height (mm)", rollW: "Roll width (mm)", cols: "Labels across", gap: "Gap (mm)", guides: "Print outlines (test)", reset: "Default (3 × 30×40)", show: "Print on label", code: "Code", serial: "Serial", model: "Model", qr: (mm: string) => `QR size: ${mm} mm`, tooSmall: "The QR would be under 12 mm and may not scan. Use a larger label or turn off some text.", tip: "In the print window choose your label printer, set paper size to the roll width × label height, margins to None and scale to 100%.", tooWide: "The labels and gaps are wider than the roll." },
  fa: { mode: "چاپگر", roll: "لیبل پرینتر (رول)", sheet: "کاغذ A4", width: "عرض لیبل (میلی‌متر)", height: "ارتفاع لیبل (میلی‌متر)", rollW: "عرض رول (میلی‌متر)", cols: "تعداد لیبل در هر ردیف", gap: "فاصله بین لیبل‌ها (میلی‌متر)", guides: "چاپ کادر دور لیبل (برای تست)", reset: "پیش‌فرض (۳ تایی ۳۰×۴۰)", show: "روی برچسب چاپ شود", code: "کد", serial: "سریال", model: "مدل", qr: (mm: string) => `اندازه QR: ${mm} میلی‌متر`, tooSmall: "QR کوچک‌تر از ۱۲ میلی‌متر می‌شود و ممکن است اسکن نشود. لیبل بزرگ‌تر انتخاب کنید یا بعضی متن‌ها را خاموش کنید.", tip: "در پنجره چاپ، لیبل پرینتر را انتخاب کنید؛ Margins روی None و Scale روی 100 باشد.", tooWide: "مجموع عرض لیبل‌ها و فاصله‌ها از عرض رول بیشتر است." },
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

  // Layout in millimetres. Wide labels put the text beside the QR, others under it.
  const pad = Math.max(1.2, Math.min(s.w, s.h) * 0.06);
  const lines = [s.code, s.serial, s.model].filter(Boolean).length;
  const side = s.w >= s.h * 1.35;
  const font = Math.min(2.8, Math.max(1.6, Math.min(s.w, s.h) * 0.085));
  const textH = lines ? lines * font * 1.3 + 0.8 : 0;
  const qr = side ? s.h - 2 * pad : Math.min(s.w - 2 * pad, s.h - 2 * pad - textH);
  const mm = (n: number) => `${n.toFixed(2)}mm`;

  const cols = s.mode === "roll" ? Math.max(1, s.cols) : 1;
  const left = (s.roll - cols * s.w - (cols - 1) * s.gap) / 2;
  const page = s.mode === "roll"
    ? `@page { size: ${s.roll}mm ${s.h}mm; margin: 0; }`
    : "@page { size: A4; margin: 8mm; }";
  // Roll mode prints one row of the roll per page.
  const rowsOf = s.mode === "roll" ? Array.from({ length: Math.ceil(rows.length / cols) }, (_, i) => rows.slice(i * cols, i * cols + cols)) : [rows];
  const num = (k: "w" | "h" | "roll" | "cols" | "gap", min: number, max: number, label: string) => <label className="grid gap-1">{label}
    <input name={`label-${k}`} type="number" min={min} max={max} step={k === "gap" ? 0.5 : 1} dir="ltr" className="min-h-10 w-24 rounded-lg border border-input bg-background px-2" value={s[k]}
      onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n)) update({ [k]: Math.max(min, Math.min(max, n)) }); }} />
  </label>;

  return <section className="rounded-lg border border-border bg-surface-soft p-6">
    <style>{`@media print { ${page} }`}</style>
    <div className="space-y-4 print:hidden">
      <div className="flex flex-wrap items-end gap-4 text-sm">
        <label className="grid gap-1">{t.mode}
          <select name="label-mode" className="min-h-10 rounded-lg border border-input bg-background px-3" value={s.mode} onChange={(e) => update({ mode: e.target.value as Settings["mode"] })}>
            <option value="roll">{t.roll}</option><option value="sheet">{t.sheet}</option>
          </select>
        </label>
        {num("w", 15, 120, t.width)}
        {num("h", 15, 120, t.height)}
        {s.mode === "roll" && <>{num("roll", 20, 120, t.rollW)}{num("cols", 1, 4, t.cols)}{num("gap", 0, 10, t.gap)}</>}
        <fieldset className="flex flex-wrap items-center gap-3"><legend className="mb-1">{t.show}</legend>
          {(["code", "serial", "model"] as const).map((k) => <label key={k} className="flex items-center gap-1.5">
            <input name={`label-${k}`} type="checkbox" className="size-4 accent-primary" checked={s[k]} onChange={(e) => update({ [k]: e.target.checked })} />{t[k]}
          </label>)}
          <label className="flex items-center gap-1.5"><input name="label-guides" type="checkbox" className="size-4 accent-primary" checked={s.guides} onChange={(e) => update({ guides: e.target.checked })} />{t.guides}</label>
        </fieldset>
        <Button variant="ghost" className="min-h-8 px-3 text-xs" onClick={() => update({ ...DEFAULTS, mode: s.mode, code: s.code, serial: s.serial, model: s.model })}>{t.reset}</Button>
      </div>
      <p className="text-sm text-muted-foreground">{t.qr(qr.toFixed(1))} · {t.tip}</p>
      {qr < 12 && <p role="alert" className="text-sm text-destructive">{t.tooSmall}</p>}
      {s.mode === "roll" && left < 0 && <p role="alert" className="text-sm text-destructive">{t.tooWide}</p>}
      <div className="flex gap-2"><Button onClick={() => window.print()}>{printLabel} ({rows.length})</Button><Button variant="ghost" onClick={onClose}>{closeLabel}</Button></div>
    </div>

    <div className="print-area mt-6 grid gap-3 print:mt-0 print:block" data-mode={s.mode}>
      {rowsOf.map((row, r) => <div key={r} className={`dc-row flex flex-wrap ${s.mode === "roll" ? "w-fit bg-neutral-100 print:bg-white" : "gap-3 print:gap-[2mm]"}`}
        style={s.mode === "roll" ? { width: `${s.roll}mm`, height: `${s.h}mm`, paddingInlineStart: mm(Math.max(0, left)), columnGap: mm(s.gap), flexWrap: "nowrap" } : undefined} dir="ltr">
        {row.map((w) => <div key={w.id} dir="ltr"
          className={`dc-label flex flex-none overflow-hidden bg-white text-neutral-900 outline outline-1 outline-dashed ${s.guides ? "outline-neutral-500" : "outline-neutral-300 print:outline-0"} ${side ? "flex-row items-center" : "flex-col items-center justify-center"}`}
          style={{ width: `${s.w}mm`, height: `${s.h}mm`, padding: mm(pad), gap: mm(side ? pad : 0.6), outlineOffset: "-0.2mm" }}>
          <QRCodeSVG value={url(w.code)} level="L" marginSize={0} size={256} style={{ width: mm(qr), height: mm(qr), flex: "none" }} />
          {lines > 0 && <div className={`min-w-0 leading-[1.3] ${side ? "text-left" : "w-full text-center"}`} style={{ fontSize: mm(font) }}>
            {s.code && <p className="truncate font-mono font-bold tracking-wide">{formatCode(w.code)}</p>}
            {s.serial && <p className="truncate">{w.serial}</p>}
            {s.model && <p className="truncate">{w.model} {describe(w.variant_barcode)}</p>}
          </div>}
        </div>)}
      </div>)}
    </div>
  </section>;
}
