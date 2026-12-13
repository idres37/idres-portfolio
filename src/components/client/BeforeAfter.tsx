"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

/**
 * Accessible before/after comparison. The handle is a real range input,
 * so it works with keyboard (←/→, Home/End) and screen readers.
 * `before` / `after` are server-rendered <Picture> elements.
 */
export function BeforeAfter({ before, after, label }: { before: React.ReactNode; after: React.ReactNode; label: string }) {
  const t = useTranslations("project");
  const [pos, setPos] = useState(50);

  return (
    <figure className="select-none">
      <div className="relative overflow-hidden rounded-(--radius-card) bg-surface" dir="ltr">
        <div aria-hidden="true">{after}</div>
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
          aria-hidden="true"
        >
          {before}
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-fg/90" style={{ left: `${pos}%` }} aria-hidden="true">
          <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-fg text-bg shadow-lg">
            ‹ ›
          </span>
        </div>
        <span className="absolute start-3 top-3 rounded-full bg-bg/70 px-3 py-1 text-xs backdrop-blur">{t("before")}</span>
        <span className="absolute end-3 top-3 rounded-full bg-bg/70 px-3 py-1 text-xs backdrop-blur">{t("after")}</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={t("sliderLabel")}
          aria-valuetext={`${pos}%`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption className="mt-3 text-sm text-muted">{label}</figcaption>
    </figure>
  );
}
