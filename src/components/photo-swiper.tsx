import { useHydrated } from "@tanstack/react-router";
import { useLayoutEffect, useRef, type PointerEvent } from "react";
import { formatNumber, isScenic, photo, type WatchModel, type WatchVariant } from "@/lib/catalog";
import { pick, useLanguage } from "@/lib/i18n";

const SETTLE = 220;

/** The large photo. On a touch screen, swiping it left or right goes to the next or previous colour. */
export function PhotoSwiper({
  model,
  variant,
  onChange,
}: {
  model: WatchModel;
  variant: WatchVariant;
  onChange: (code: string) => void;
}) {
  const { locale } = useLanguage();
  const hydrated = useHydrated();
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; at: number; dx: number; on: boolean } | null>(null);
  const settling = useRef(false);

  const all = model.variants;
  const i = all.indexOf(variant);
  const next = all[(i + 1) % all.length]!;
  const previous = all[(i - 1 + all.length) % all.length]!;
  // Same order as the colour thumbnails: in Persian the next colour is on the left.
  const [left, right] = locale === "fa" ? [next, previous] : [previous, next];
  const slides =
    hydrated && all.length > 1
      ? [
          { v: variant, side: 0, key: variant.code },
          { v: right, side: 1, key: right.code },
          { v: left, side: -1, key: left === right ? `${left.code}-left` : left.code },
        ]
      : [{ v: variant, side: 0, key: variant.code }];

  const move = (x: string, animate: boolean) => {
    const el = track.current;
    if (!el) return;
    el.style.transition = animate ? `transform ${SETTLE}ms ease-out` : "none";
    el.style.transform = `translateX(${x})`;
  };

  // The new colour takes the middle place in the same paint in which the track jumps back.
  useLayoutEffect(() => {
    settling.current = false;
    move("0px", false);
  }, [variant]);

  const down = (e: PointerEvent) => {
    if (all.length < 2 || !e.isPrimary || e.pointerType === "mouse" || settling.current) return;
    drag.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, dx: 0, on: false };
  };
  const drags = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || !e.isPrimary) return;
    d.dx = e.clientX - d.x;
    if (!d.on) {
      if (Math.abs(d.dx) < 8 || Math.abs(d.dx) < Math.abs(e.clientY - d.y)) return;
      d.on = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    move(`${d.dx}px`, false);
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    const far = Math.abs(d.dx) > e.currentTarget.clientWidth * 0.2;
    const quick = Math.abs(d.dx) > 24 && Math.abs(d.dx) / Math.max(e.timeStamp - d.at, 1) > 0.35;
    if (e.type === "pointercancel" || !(far || quick)) return move("0px", true);
    settling.current = true;
    move(d.dx < 0 ? "-100%" : "100%", true);
    window.setTimeout(() => onChange((d.dx < 0 ? right : left).code), SETTLE);
  };

  return (
    <div
      className="relative aspect-square touch-pan-y touch-pinch-zoom select-none overflow-hidden rounded-xl bg-surface-deep"
      onPointerDown={down}
      onPointerMove={drags}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div ref={track} className="absolute inset-0">
        {slides.map(({ v, side, key }) => (
          <div key={key} aria-hidden={side !== 0} className="absolute inset-0 bg-white" style={{ transform: `translateX(${side * 100}%)` }}>
            <img
              src={photo(v.image, true)}
              alt={side === 0 ? `${locale === "fa" ? "ساعت دنیل سزار" : "Daniel Caesar"} ${model.ref} — ${pick(v.dial, locale)}` : ""}
              width={720}
              height={720}
              draggable={false}
              fetchPriority={side === 0 ? "high" : "low"}
              className={`fade-in size-full ${isScenic(model) ? "object-cover" : "object-contain"}`}
            />
          </div>
        ))}
      </div>
      {/* Turns the white of the studio photos into the page's surface colour. Blend modes leave black corners on a moving layer. */}
      {!isScenic(model) && <div aria-hidden className="pointer-events-none absolute inset-0 bg-[rgb(138_72_55/0.06)]" />}
      {all.length > 1 && (
        <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-background/85 px-3 py-1 text-xs font-medium text-foreground lg:hidden">
          {locale === "fa" ? `${formatNumber(i + 1, "fa")} از ${formatNumber(all.length, "fa")}` : `${i + 1} of ${all.length}`}
        </span>
      )}
    </div>
  );
}
