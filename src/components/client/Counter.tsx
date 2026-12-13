"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";

function compact(n: number, locale: string) {
  return new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-latn" : "en", {
    notation: n >= 10000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(n);
}

/**
 * Counts up from 0 when scrolled into view (static with reduced motion).
 * The server HTML shows the final number (SEO / no-JS); the animation writes
 * straight to the text node, so it costs no React re-renders.
 */
export function Counter({ value, prefix = "", suffix = "", duration = 1400 }: { value: number; prefix?: string; suffix?: string; duration?: number }) {
  const locale = useLocale();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const show = (n: number) => (el.textContent = `${prefix}${compact(n, locale)}${suffix}`);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          show(Math.round(value * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        show(0);
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      show(value);
    };
  }, [value, duration, prefix, suffix, locale]);

  return (
    <span ref={ref} className="tabular-nums" dir="ltr">
      {`${prefix}${compact(value, locale)}${suffix}`}
    </span>
  );
}
