/** Finds watches by reference (1436G), colour code (505), Holoo barcode, or plain words such as «ست آبی». */
import {
  allModels,
  genderLabels,
  getVariant,
  shapeLabels,
  strapLabels,
  type Localized,
  type WatchModel,
  type WatchVariant,
} from "@/lib/catalog";

export type Hit = { model: WatchModel; variant: WatchVariant; /** The customer asked for this colour, not only the model. */ exact: boolean };

/** Persian and Arabic digits and letters are typed in several ways: bring them to one form. */
const normal = (s: string) =>
  s
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[آأإ]/g, "ا")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, "")
    .toLowerCase();

const IGNORED = new Set(["dc", "ref", "daniel", "caesar", "watch", "watches", "model", "ساعت", "ساعتهای", "مدل", "رفرنس", "رفرانس", "کد", "رنگ", "دنیل", "سزار", "با", "و", "ای", "صفحه", "قاب"]);
const SAME: Record<string, string> = { خاکستری: "طوسی", پرتقالی: "نارنجی", نسکافه: "قهوه", سیاه: "مشکی", gray: "grey", ladies: "women" };

const tokens = (q: string) =>
  normal(q)
    .replace(/\bdc[\s.-]*(?=\d)/g, "")
    .replace(/(\d{4})[\s.-]*(gl|lg|g|l)(?![a-z])/g, (_, n: string, l: string) => `${n}${l === "lg" ? "gl" : l} `)
    .split(/[^a-z0-9\u0600-\u06ff]+/)
    .filter((w) => w && !IGNORED.has(w))
    .map((w) => SAME[w] ?? w);

const words = (...ls: (Localized | undefined)[]) =>
  ls.flatMap((l) => (l ? normal(`${l.en} ${l.fa}`).split(/[^a-z0-9\u0600-\u06ff]+/) : [])).filter(Boolean);

type Entry = { model: WatchModel; words: string[]; variants: { variant: WatchVariant; words: string[]; codes: string[] }[] };

const index: Entry[] = allModels.map((model) => ({
  model,
  words: words(genderLabels[model.gender], strapLabels[model.strap], shapeLabels[model.shape]),
  variants: model.variants.map((variant) => ({
    variant,
    words: words(variant.dial, variant.finish, variant.band),
    codes: variant.options?.flat() ?? variant.barcodes,
  })),
}));

/** "1430", "1430g" and "1430l" all lead to the set 1430GL. */
const isRef = (ref: string, w: string) => {
  const m = /^(\d{1,4})([gl]*)$/.exec(w);
  if (!m) return false;
  const [, digits = "", letters = ""] = m;
  return ref.startsWith(digits) && [...letters].every((l) => ref.toLowerCase().slice(4).includes(l));
};

/** A wrong G or L after a right number still finds the model. */
export function findWatches(query: string): Hit[] {
  const ws = tokens(query);
  const hits = search(ws);
  return hits.length > 0 ? hits : search(ws.map((w) => w.replace(/^(\d{4})[gl]+$/, "$1")));
}

function search(ws: string[]): Hit[] {
  if (ws.length === 0) return [];
  const byRef: Hit[] = [];
  const byColour: Hit[] = [];
  for (const { model, words: about, variants } of index) {
    const refWord = ws.find((w) => isRef(model.ref, w));
    // A bare 3-digit number can be the start of a reference or a colour code: try both.
    const attempt = (rest: string[]) => {
      const colour = rest.filter((w) => !about.some((x) => x.startsWith(w)));
      if (colour.length === 0) return { model, variant: getVariant(model), exact: false };
      const hits = variants.filter((v) =>
        colour.every((w) =>
          /^\d+$/.test(w)
            ? w.length === 3
              ? v.codes.some((c) => c.endsWith(w))
              : w.length >= 7 && v.codes.some((c) => c.startsWith(w))
            : v.words.some((x) => x.startsWith(w)),
        ),
      );
      const first = hits.find((v) => v.variant === getVariant(model)) ?? hits[0];
      return first && { model, variant: first.variant, exact: true };
    };
    const ref = refWord && attempt(ws.filter((w) => w !== refWord));
    if (ref) byRef.push(ref);
    else {
      const hit = attempt(ws);
      if (hit) byColour.push(hit);
    }
  }
  return [...byRef, ...byColour];
}
