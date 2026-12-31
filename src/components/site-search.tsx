import { useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { Suspense, lazy, useState, type FormEvent } from "react";
import { useLanguage } from "@/lib/i18n";

// The catalogue is only loaded once somebody searches.
const SearchResults = lazy(() => import("@/components/search-results"));

const copy = {
  en: { label: "Search watches", hint: "Reference, e.g. 1436G — or colour code", close: "Close search" },
  fa: { label: "جستجوی ساعت", hint: "رفرانس ساعت، مثلاً 1436G یا کد رنگ", close: "بستن جستجو" },
};

/** The search panel under the header. */
export function SiteSearch({ onClose }: { onClose: () => void }) {
  const { locale } = useLanguage();
  const t = copy[locale];
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    const { findWatches } = await import("@/lib/search");
    const hits = findWatches(q);
    const only = hits.length === 1 ? hits[0] : undefined;
    if (only) await navigate({ to: "/watches/$slug", params: { slug: only.model.slug }, search: { c: only.variant.code } });
    else await navigate({ to: "/watches", search: { q } });
    onClose();
  }

  return (
    <div id="site-search" className="absolute inset-x-0 top-full max-h-[calc(100dvh-72px)] overflow-y-auto border-y border-border bg-background shadow-lg">
      <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
        <form role="search" onSubmit={submit} className="relative">
          <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoFocus
            maxLength={60}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t.label}
            placeholder={t.hint}
            className="min-h-13 w-full rounded-lg border border-input bg-background px-12 text-base outline-none focus:border-primary [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" onClick={onClose} aria-label={t.close} className="absolute end-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center text-muted-foreground hover:text-foreground">
            <X className="size-5" />
          </button>
        </form>
        <div aria-live="polite">
          {query.trim() && (
            <Suspense fallback={null}>
              <SearchResults query={query} onPick={onClose} />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}
