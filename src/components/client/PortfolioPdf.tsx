"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { track } from "@/lib/analytics";

export type PdfProject = {
  slug: string;
  title: string;
  client: string;
  year: number;
  role: string;
  category: string;
  summary: string;
  cover: string;
  coverAlt: string;
  url: string;
  tools: string[];
  metrics: { label: string; value: string }[];
  gallery: string[];
};

type Header = { name: string; headline: string; contact: string[]; site: string };

/**
 * Select projects → window.print() → the browser's "Save as PDF".
 * No PDF library needed; layout lives in print CSS (globals.css @media print).
 */
export function PortfolioPdf({ projects, header }: { projects: PdfProject[]; header: Header }) {
  const t = useTranslations("pdf");
  const [selected, setSelected] = useState<string[]>(() => projects.slice(0, 4).map((p) => p.slug));
  const chosen = projects.filter((p) => selected.includes(p.slug));
  const toggle = (slug: string) => setSelected((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]));

  function generate() {
    if (!chosen.length) return;
    track("Portfolio PDF", { count: chosen.length });
    window.print();
  }

  return (
    <>
      <div className="no-print">
        <fieldset className="card p-6">
          <legend className="sr-only">{t("select")}</legend>
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="eyebrow">{t("select")}</p>
            <button type="button" className="link-accent text-sm" onClick={() => setSelected(projects.map((p) => p.slug))}>
              {t("selectAll")}
            </button>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {projects.map((p) => (
              <li key={p.slug}>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-line px-4 py-3 hover:border-fg/30">
                  <input type="checkbox" className="h-4 w-4 accent-[var(--color-accent)]" checked={selected.includes(p.slug)} onChange={() => toggle(p.slug)} />
                  <span>
                    {p.title}
                    <span className="block text-xs text-muted">
                      {p.category} · {p.year}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        <div className="mt-6 flex items-center gap-4">
          <button type="button" className="btn-primary" onClick={generate} disabled={!chosen.length} data-testid="pdf-generate">
            {t("generate")}
          </button>
          {!chosen.length && <p className="text-sm text-danger">{t("none")}</p>}
        </div>
        <p className="mt-10 eyebrow">Preview</p>
      </div>

      {/* Printable document (also shown on screen as a preview) */}
      <div className="mt-4 space-y-6 print:mt-0 print:space-y-0">
        <section className="print-page print-avoid card p-8 print:border-0 print:p-0">
          <p className="text-3xl">{header.name}</p>
          <p className="mt-2 text-lg text-muted">{header.headline}</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted" dir="ltr">
            {header.contact.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <ol className="mt-10 space-y-2">
            {chosen.map((p, i) => (
              <li key={p.slug} className="flex justify-between gap-4 border-b border-line pb-2">
                <span>
                  {String(i + 1).padStart(2, "0")} — {p.title}
                </span>
                <span className="text-sm text-muted">
                  {p.client} · {p.year}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {chosen.map((p) => (
          <article key={p.slug} className="print-page card overflow-hidden print:rounded-none print:border-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.cover} alt={p.coverAlt} className="aspect-video w-full object-cover" />
            <div className="p-8 print:px-0 print:py-5">
              <p className="eyebrow">
                {p.category} · {p.year}
              </p>
              <h2 className="mt-2 text-2xl">{p.title}</h2>
              <p className="mt-1 text-sm text-muted">
                {p.client} — {p.role}
              </p>
              <p className="mt-4 max-w-3xl">{p.summary}</p>
              {p.metrics.length > 0 && (
                <dl className="mt-6 grid grid-cols-3 gap-4">
                  {p.metrics.map((m) => (
                    <div key={m.label} className="print-avoid">
                      <dt className="text-xs text-muted">{m.label}</dt>
                      <dd className="text-xl tabular-nums" dir="ltr">
                        {m.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {p.gallery.length > 0 && (
                <div className="mt-6 grid grid-cols-3 gap-2">
                  {p.gallery.slice(0, 3).map((g) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={g} src={g} alt="" className="aspect-[4/3] w-full rounded object-cover" />
                  ))}
                </div>
              )}
              <p className="mt-6 text-xs text-muted" dir="ltr">
                {p.tools.join(" · ")} — {p.url}
              </p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
