"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

/**
 * Filters server-rendered project cards (children with data-category) without
 * shipping the project data to the client. State is kept in ?filter= for sharing.
 */
export function WorkFilter({
  categories,
  counts,
  children,
}: {
  categories: readonly string[];
  counts: Record<string, number>;
  children: React.ReactNode;
}) {
  const t = useTranslations("work");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const f = new URLSearchParams(location.search).get("filter");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from ?filter= after hydration (static export)
    if (f && (f === "all" || categories.includes(f))) setFilter(f);
  }, [categories]);

  useEffect(() => {
    const grid = document.getElementById("work-grid");
    if (!grid) return;
    grid.querySelectorAll<HTMLElement>("[data-item]").forEach((el) => {
      el.hidden = filter !== "all" && el.dataset.item !== filter;
    });
    const url = new URL(location.href);
    if (filter === "all") url.searchParams.delete("filter");
    else url.searchParams.set("filter", filter);
    history.replaceState(null, "", url);
  }, [filter]);

  const total = useMemo(() => Object.values(counts).reduce((a, b) => a + b, 0), [counts]);
  const visible = filter === "all" ? total : (counts[filter] ?? 0);

  return (
    <>
      <div role="group" aria-label={t("title")} className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {["all", ...categories].map((c) => (
          <button
            key={c}
            type="button"
            className="chip shrink-0"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
            data-testid={`filter-${c}`}
          >
            {t(c as "all")}
            <span className="ms-2 text-xs opacity-60 tabular-nums">{c === "all" ? total : (counts[c] ?? 0)}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {t("count", { count: visible })}
      </p>
      {children}
      {visible === 0 && <p className="py-16 text-center text-muted">{t("empty")}</p>}
    </>
  );
}
