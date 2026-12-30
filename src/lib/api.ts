/**
 * Client for the PHP warranty API that runs on the same host (public/api/index.php).
 * Every call is same-origin; writes carry the X-DC header the API requires.
 */
export class ApiError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}

async function call<T>(action: string, init: { query?: Record<string, string | number>; body?: unknown } = {}): Promise<T> {
  const params = new URLSearchParams({ a: action });
  for (const [k, v] of Object.entries(init.query ?? {})) params.set(k, String(v));
  const res = await fetch(`/api/index.php?${params}`, init.body === undefined
    ? { credentials: "same-origin" }
    : { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-DC": "1" }, body: JSON.stringify(init.body) });
  let data: unknown = null;
  try { data = await res.json(); } catch { /* not JSON: PHP missing or a server error page */ }
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string } | null)?.error ?? "network");
  return data as T;
}

export type PublicWarranty = {
  serial: string;
  model: string;
  case_band: string | null;
  dial: string | null;
  status: "pending" | "active" | "expired" | "void";
  activated_at: string | null;
  expires_at: string | null;
  phone_hint: string | null;
};
export type Gender = "male" | "female";
export type ActivateResult = "activated" | "invalid" | "not_found" | "active" | "void";

export type Variant = { barcode: string; model_no: string; factory_no: string; case_band: string; dial: string; qty_ordered: number; serial_seq: number };
export type Batch = { id: number; variant_barcode: string; model_no: string; qty: number; created_at: string };
export type CodeRow = { id: number; serial: string; code: string; model: string; variant_barcode: string | null; status: string; case_band: string | null; dial: string | null };
export type WarrantyRow = CodeRow & {
  owner_name: string | null; owner_phone: string | null; owner_email: string | null;
  owner_province: string | null; owner_city: string | null; owner_gender: Gender | null;
  activated_at: string | null; expires_at: string | null;
};
export type Message = { id: number; name: string; contact: string; topic: string; message: string; created_at: string };
export type PriceSettings = { markup: number; count: number; last_sync: string | null; key_set: boolean };
export type StockTexts = { limit: number; in: string; low: string; out: string };
export type StockSettings = StockTexts & { count: number; last_sync: string | null };
/** `stock` is missing while the server still runs an older API. */
export type PriceList = { prices: Record<string, number>; stock?: StockTexts & { left: Record<string, number> } };
export type Stats = { total: number; pending: number; active: number; void: number };

export const api = {
  lookup: (code: string) => call<{ warranty: PublicWarranty | null }>("lookup", { query: { code } }).then((r) => r.warranty),
  activate: (body: { code: string; name: string; phone: string; email?: string; province: string; city: string; gender: Gender }) => call<{ result: ActivateResult }>("activate", { body }).then((r) => r.result),
  contact: (body: { name: string; contact: string; topic: string; message: string }) => call<{ ok: true }>("contact", { body }),

  me: () => call<{ user: { username: string } | null }>("me").then((r) => r.user),
  login: (username: string, password: string) => call<{ ok: true }>("login", { body: { username, password } }),
  logout: () => call<{ ok: true }>("logout", { body: {} }),
  changePassword: (current: string, next: string) => call<{ ok: true }>("password", { body: { current, next } }),

  stats: () => call<Stats>("stats"),
  variants: () => call<Variant[]>("variants"),
  batches: () => call<Batch[]>("batches"),
  messages: () => call<Message[]>("messages"),
  makeBatch: (barcode: string, qty: number) => call<{ created: number }>("make_batch", { body: { barcode, qty } }).then((r) => r.created),
  makeModel: (model: string) => call<{ created: number }>("make_model", { body: { model } }).then((r) => r.created),
  codesForBatch: (batch: number) => call<CodeRow[]>("codes", { query: { batch } }),
  codesForModel: (model: string) => call<CodeRow[]>("codes", { query: { model } }),
  search: (term: string, status: string) => call<WarrantyRow[]>("search", { query: { term, status } }),
  customers: () => call<WarrantyRow[]>("customers"),
  prices: () => call<PriceList>("prices"),
  priceSettings: () => call<PriceSettings>("price_settings"),
  savePriceSettings: (markup: number) => call<PriceSettings>("price_settings", { body: { markup } }),
  stockSettings: () => call<StockSettings>("stock_settings"),
  saveStockSettings: (s: StockTexts) => call<StockSettings>("stock_settings", { body: s }),
  newSyncKey: () => call<{ key: string }>("sync_key", { body: {} }).then((r) => r.key),
  void: (id: number) => call<{ ok: true }>("void", { body: { id } }),
};
