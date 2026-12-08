import type { Locale } from "./catalog";

/** Warranty term, counted from the moment of activation. */
export const WARRANTY_YEARS = 1;

/** Activation codes are 12 characters from an alphabet without 0, 1, I or O. */
export const latinDigits = (value: string) =>
  value.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

export const normalizeCode = (value: string) => latinDigits(value).toUpperCase().replace(/[^A-Z0-9]/g, "");

/** Iranian mobile in any common form → 09xxxxxxxxx, or "" when it is not one. Mirrors the API's check. */
export function normalizeMobile(value: string) {
  let p = latinDigits(value).replace(/\D/g, "");
  if (p.startsWith("0098")) p = p.slice(4);
  else if (p.startsWith("98") && p.length === 12) p = p.slice(2);
  if (p.length === 10 && p.startsWith("9")) p = `0${p}`;
  return /^09\d{9}$/.test(p) ? p : "";
}

export const isWarrantyCode = (value: string) => /^[2-9A-HJ-NP-Z]{12}$/.test(normalizeCode(value));

/** ABCD-EFGH-JKLM, as printed on the warranty card. */
export const formatCode = (value: string) => normalizeCode(value).replace(/(.{4})(?=.)/g, "$1-");

export function formatDate(iso: string | null | undefined, locale: Locale) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR-u-ca-persian" : "en-GB", { dateStyle: "long" }).format(new Date(iso));
}

export type WarrantyStatus = "pending" | "active" | "expired" | "void";

export type WarrantyRecord = {
  serial: string;
  model: string;
  case_band: string | null;
  dial: string | null;
  status: string;
  activated_at: string | null;
  expires_at: string | null;
};
