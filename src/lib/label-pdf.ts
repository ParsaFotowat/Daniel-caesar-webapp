/**
 * Builds the QR warranty labels as a PDF whose pages have the exact label-roll size.
 * Printing a PDF avoids the browser's own print quirks (headers and footers, scaling):
 * open it, print, choose the label printer and "Actual size".
 */
import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import type { CodeRow } from "@/lib/api";
import { formatCode } from "@/lib/warranty";

export type LabelPdfOptions = {
  mode: "roll" | "sheet";
  pageW: number;        // roll mode: page width (mm)
  w: number; h: number; // label (mm)
  positions: number[];  // roll mode: left edge of each column (mm)
  rotate: 0 | 90 | 270;
  code: boolean; serial: boolean; model: boolean;
  guides: boolean;
  url: (code: string) => string;
  describe: (barcode: string | null) => string;
};

const PT_PER_MM = 72 / 25.4;

export function labelPdf(rows: CodeRow[], o: LabelPdfOptions): jsPDF {
  const { w: W, h: H } = o;
  const pad = Math.max(1.2, Math.min(W, H) * 0.06);
  const side = W >= H * 1.35;
  const font = Math.min(2.8, Math.max(1.6, Math.min(W, H) * 0.085));
  const lineH = font * 1.3;
  const texts = (r: CodeRow) => [
    o.code ? { text: formatCode(r.code), mono: true } : null,
    o.serial ? { text: r.serial, mono: false } : null,
    o.model ? { text: `${r.model} ${o.describe(r.variant_barcode)}`.trim(), mono: false } : null,
  ].filter((x): x is { text: string; mono: boolean } => x !== null);
  const lines = [o.code, o.serial, o.model].filter(Boolean).length;
  const textH = lines ? lines * lineH + 0.8 : 0;
  const qr = side ? H - 2 * pad : Math.min(W - 2 * pad, H - 2 * pad - textH);

  const roll = o.mode === "roll";
  const turned = roll && o.rotate !== 0;
  const cols = roll ? Math.max(1, o.positions.length) : 1;
  const [pw, ph] = roll ? (turned ? [H, o.pageW] : [o.pageW, H]) : [210, 297];
  const doc = new jsPDF({ unit: "mm", format: [pw, ph], orientation: pw > ph ? "landscape" : "portrait", compress: true });

  // Sheet mode grid on A4.
  const margin = 8, gap = 2;
  const perRow = Math.max(1, Math.floor((210 - 2 * margin + gap) / (W + gap)));
  const perCol = Math.max(1, Math.floor((297 - 2 * margin + gap) / (H + gap)));

  rows.forEach((r, i) => {
    let ox = 0, oy = 0, P = 0;
    if (roll) {
      const col = i % cols;
      if (i > 0 && col === 0) doc.addPage([pw, ph], pw > ph ? "landscape" : "portrait");
      P = o.positions[col] ?? 0;
    } else {
      const k = i % (perRow * perCol);
      if (i > 0 && k === 0) doc.addPage([210, 297], "portrait");
      ox = margin + (k % perRow) * (W + gap);
      oy = margin + Math.floor(k / perRow) * (H + gap);
    }
    // Label-local (u, v) in mm → page (x, y).
    const map = (u: number, v: number): [number, number] => {
      if (!roll) return [ox + u, oy + v];
      if (o.rotate === 90) return [H - v, P + u];
      if (o.rotate === 270) return [v, o.pageW - P - u];
      return [P + u, v];
    };
    const rect = (u: number, v: number, du: number, dv: number, style: "F" | "S") => {
      const [x1, y1] = map(u, v), [x2, y2] = map(u + du, v + dv);
      doc.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1), style);
    };
    const angle = !roll || o.rotate === 0 ? 0 : o.rotate === 90 ? -90 : 90;

    if (o.guides) { doc.setLineWidth(0.15); doc.setDrawColor(120, 120, 120); rect(0, 0, W, H, "S"); }

    // QR: dark modules, merged into horizontal runs.
    const m = QRCode.create(o.url(r.code), { errorCorrectionLevel: "L" }).modules;
    const n = m.size, cell = qr / n;
    const block = qr + (lines ? 0.6 + lines * lineH : 0);
    const qx = side ? pad : (W - qr) / 2;
    const qy = side ? (H - qr) / 2 : (H - block) / 2;
    doc.setFillColor(0, 0, 0);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (!m.get(y, x)) continue;
        let run = 1;
        while (x + run < n && m.get(y, x + run)) run++;
        rect(qx + x * cell, qy + y * cell, run * cell + 0.01, cell + 0.01, "F");
        x += run - 1;
      }
    }

    // Text lines, centred under the QR (or left-aligned beside it on wide labels).
    const tx0 = side ? pad + qr + pad : pad;
    const tw = side ? W - tx0 - pad : W - 2 * pad;
    let ty = side ? (H - lines * lineH) / 2 : qy + qr + 0.6;
    doc.setTextColor(0, 0, 0);
    for (const t of texts(r)) {
      doc.setFont(t.mono ? "courier" : "helvetica", t.mono ? "bold" : "normal");
      doc.setFontSize(font * PT_PER_MM);
      let s = t.text;
      while (s.length > 1 && doc.getTextWidth(s) > tw) s = s.slice(0, -1);
      const sw = doc.getTextWidth(s);
      const u = side ? tx0 : (W - sw) / 2;
      const [x, y] = map(u, ty + font * 0.95);
      doc.text(s, x, y, { angle });
      ty += lineH;
    }
  });
  return doc;
}
