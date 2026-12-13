"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

type Row = { key: string; count: number };

function Table({ rows, label, labelOf, clicks, empty }: { rows: Row[]; label: string; labelOf: (k: string) => string; clicks: string; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-line text-start text-muted">
          <th className="py-2 text-start font-normal">{label}</th>
          <th className="py-2 text-end font-normal">{clicks}</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <td colSpan={2} className="py-4 text-muted">
              {empty}
            </td>
          </tr>
        )}
        {rows.map((r) => (
          <tr key={r.key} className="border-b border-line">
            <td className="py-3">
              <span className="block">{labelOf(r.key)}</span>
              <span className="mt-1 block h-1 rounded-full bg-accent" style={{ width: `${(r.count / max) * 100}%` }} />
            </td>
            <td className="py-3 text-end tabular-nums">{r.count}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Tiny private dashboard: most-clicked projects + WhatsApp clicks by source. */
export function Insights({ titles }: { titles: Record<string, string> }) {
  const t = useTranslations("insights");
  const [pw, setPw] = useState("");
  const [data, setData] = useState<{ projects: Row[]; whatsapp: Row[] } | null>(null);
  const [error, setError] = useState("");

  async function load(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/insights", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) }).catch(() => null);
    if (!res?.ok) return setError(res ? `${res.status}` : "network");
    setData(await res.json());
  }

  if (!data)
    return (
      <form onSubmit={load} className="card max-w-sm space-y-4 p-6">
        <label htmlFor="ins-pw" className="label">
          {t("password")}
        </label>
        <input id="ins-pw" type="password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} />
        {error && <p className="text-sm text-danger">Error {error}</p>}
        <button className="btn-primary w-full">{t("load")}</button>
      </form>
    );

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="card p-6">
        <Table rows={data.projects} label={t("project")} labelOf={(k) => titles[k] ?? k} clicks={t("clicks")} empty={t("empty")} />
      </div>
      <div className="card p-6">
        <Table rows={data.whatsapp} label={t("whatsapp")} labelOf={(k) => k} clicks={t("clicks")} empty={t("empty")} />
      </div>
    </div>
  );
}
