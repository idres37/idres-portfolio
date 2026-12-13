"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pricing } from "@/config/pricing";
import { estimateQuote, formatMoney } from "@/lib/quote";
import { whatsappUrl, type Locale } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { lp } from "@/lib/paths";
import { Icon } from "@/components/Icon";

export function QuoteBuilder() {
  const t = useTranslations("quote");
  const locale = useLocale() as Locale;
  const [serviceId, setServiceId] = useState(pricing.services[0].id);
  const service = pricing.services.find((s) => s.id === serviceId)!;
  const [durationId, setDurationId] = useState(service.durations[0].id);
  const [extras, setExtras] = useState<Record<string, number>>({});
  const [travel, setTravel] = useState(false);
  const [rush, setRush] = useState(false);

  const result = useMemo(
    () => estimateQuote({ serviceId, durationId, deliverables: extras, travel, rush }),
    [serviceId, durationId, extras, travel, rush],
  );

  const summary = useMemo(() => {
    if (!result) return "";
    const dur = service.durations.find((d) => d.id === durationId)!;
    const ex = result.lines
      .map((l) => {
        const d = service.deliverables.find((x) => x.id === l.id)!;
        return `${d.label[locale]}${d.perUnit ? ` ×${l.qty}` : ""}`;
      })
      .join("، ");
    return [
      `• ${service.label[locale]} — ${dur.label[locale]}`,
      ex && `• ${ex}`,
      travel && `• ${t("travel")}`,
      rush && `• ${t("rush")}`,
      `• ${t("estimate")}: ${formatMoney(result.min, "LYD", locale)} – ${formatMoney(result.max, "LYD", locale)}`,
    ]
      .filter(Boolean)
      .join("\n");
  }, [result, service, durationId, travel, rush, locale, t]);

  const budgetBucket = !result ? "unsure" : result.max < 1000 ? "lt1000" : result.max <= 3000 ? "1000-3000" : result.max <= 6000 ? "3000-6000" : "gt6000";
  const formHref = `${lp(locale, "/contact")}?type=${serviceId}&budget=${budgetBucket}&details=${encodeURIComponent(summary)}`;

  return (
    <div className="card grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.3fr_1fr]" data-testid="quote-builder">
      <div className="space-y-7">
        <fieldset>
          <legend className="label">{t("service")}</legend>
          <div className="flex flex-wrap gap-2">
            {pricing.services.map((s) => (
              <button
                key={s.id}
                type="button"
                className="chip"
                aria-pressed={s.id === serviceId}
                onClick={() => {
                  setServiceId(s.id);
                  setDurationId(s.durations[0].id);
                  setExtras({});
                }}
              >
                {s.label[locale]}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">{t("duration")}</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {service.durations.map((d) => (
              <label
                key={d.id}
                className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm transition-colors ${d.id === durationId ? "border-accent text-fg" : "border-line text-muted hover:text-fg"}`}
              >
                <input type="radio" name="duration" value={d.id} checked={d.id === durationId} onChange={() => setDurationId(d.id)} className="accent-[var(--color-accent)]" />
                {d.label[locale]}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">{t("extras")}</legend>
          <ul className="space-y-2">
            {service.deliverables.map((d) => {
              const v = extras[d.id] ?? 0;
              return (
                <li key={d.id} className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-line px-4 py-2">
                  <label className="flex flex-1 cursor-pointer items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={v > 0}
                      onChange={(e) => setExtras((x) => ({ ...x, [d.id]: e.target.checked ? 1 : 0 }))}
                      className="h-4 w-4 accent-[var(--color-accent)]"
                    />
                    {d.label[locale]}
                  </label>
                  {d.perUnit && v > 0 && (
                    <input
                      type="number"
                      min={1}
                      max={d.max ?? 99}
                      value={v}
                      aria-label={`${t("qty")} — ${d.label[locale]}`}
                      onChange={(e) => setExtras((x) => ({ ...x, [d.id]: Math.max(1, Math.min(d.max ?? 99, Number(e.target.value) || 1)) }))}
                      className="field h-10 min-h-0 w-20 px-2 py-1 text-center"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </fieldset>

        <div className="flex flex-col gap-2 text-sm">
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={travel} onChange={(e) => setTravel(e.target.checked)} className="h-4 w-4 accent-[var(--color-accent)]" />
            {t("travel")}
          </label>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={rush} onChange={(e) => setRush(e.target.checked)} className="h-4 w-4 accent-[var(--color-accent)]" />
            {t("rush")}
          </label>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-6 rounded-xl bg-surface-2 p-6 lg:sticky lg:top-28 lg:h-fit">
        <div aria-live="polite">
          <p className="eyebrow">{t("estimate")}</p>
          {result && (
            <>
              <p className="mt-3 text-3xl text-accent sm:text-4xl" data-testid="quote-range">
                {formatMoney(result.min, "LYD", locale)} – {formatMoney(result.max, "LYD", locale)}
              </p>
              <p className="mt-2 text-sm text-muted" dir="auto">
                {t("approx", { range: `${result.usdMin.toLocaleString("en")}–${result.usdMax.toLocaleString("en")}` })}
              </p>
            </>
          )}
          <p className="mt-4 text-xs text-muted">{t("disclaimer")}</p>
        </div>
        <div className="flex flex-col gap-3">
          <a
            href={whatsappUrl(locale, { type: "quote", summary })}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            onClick={() => track("Quote Built", { service: serviceId, max: result?.max ?? 0, via: "whatsapp" })}
          >
            <Icon name="whatsapp" size={18} /> {t("sendWhatsapp")}
          </a>
          <a href={formHref} className="btn-ghost" onClick={() => track("Quote Built", { service: serviceId, max: result?.max ?? 0, via: "form" })}>
            {t("sendForm")}
          </a>
        </div>
      </div>
    </div>
  );
}
