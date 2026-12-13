"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { recommend, type Budget, type FinderAnswer, type Frequency, type Goal } from "@/lib/finder";
import type { Locale } from "@/lib/whatsapp";
import type { Package } from "@/lib/schemas";
import { WhatsAppButton } from "./WhatsApp";

type Step = 0 | 1 | 2 | 3;

export function PackageFinder({ packages }: { packages: Package[] }) {
  const t = useTranslations("finder");
  const tq = useTranslations("quote");
  const locale = useLocale() as Locale;
  const [step, setStep] = useState<Step>(0);
  const [a, setA] = useState<Partial<FinderAnswer>>({});

  const questions: { key: keyof FinderAnswer; q: string; options: { v: string; label: string }[] }[] = [
    {
      key: "goal",
      q: t("q1"),
      options: [
        { v: "social", label: t("q1a") },
        { v: "trust", label: t("q1b") },
        { v: "photos", label: t("q1c") },
        { v: "brand", label: t("q1d") },
        { v: "edit", label: t("q1e") },
      ],
    },
    { key: "frequency", q: t("q2"), options: [{ v: "monthly", label: t("q2a") }, { v: "once", label: t("q2b") }] },
    {
      key: "budget",
      q: t("q3"),
      options: [
        { v: "low", label: t("q3a") },
        { v: "mid", label: t("q3b") },
        { v: "high", label: t("q3c") },
      ],
    },
  ];

  const done = step === 3 && a.goal && a.frequency && a.budget;
  const result = done ? recommend(a as FinderAnswer) : null;
  const pkg = result ? packages.find((p) => p.id === result.packageId) : null;

  return (
    <div className="card p-6 sm:p-10" data-testid="package-finder">
      <h3 className="text-xl sm:text-2xl">{t("title")}</h3>
      <p className="mt-2 text-sm text-muted">{t("intro")}</p>

      <div className="mt-6 flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${i < step ? "bg-accent" : "bg-line"}`} />
        ))}
      </div>

      <div aria-live="polite" className="mt-8">
        {!done ? (
          <fieldset key={step}>
            <legend className="mb-4 text-lg">{questions[step].q}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {questions[step].options.map((o) => (
                <button
                  key={o.v}
                  type="button"
                  className="min-h-12 rounded-xl border border-line px-4 py-3 text-start text-sm text-muted transition-colors hover:border-accent hover:text-fg"
                  onClick={() => {
                    setA((x) => ({ ...x, [questions[step].key]: o.v as Goal & Frequency & Budget }));
                    setStep((s) => (s + 1) as Step);
                  }}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>
        ) : (
          pkg &&
          result && (
            <div>
              <p className="eyebrow">{t("result")}</p>
              <p className="mt-2 text-2xl text-accent">{pkg.name[locale]}</p>
              <p className="mt-1 text-muted">{pkg.price[locale]}</p>
              <p className="mt-4">{t("why", { reason: t(result.reason) })}</p>
              {result.budgetNote && <p className="mt-2 text-sm text-muted">{t("budgetNote")}</p>}
              <div className="mt-6 flex flex-wrap gap-3">
                <WhatsAppButton source="finder" ctx={{ type: "package", title: pkg.name[locale] }} />
                <a href={`#quote`} className="btn-ghost">
                  {tq("title")}
                </a>
                <button type="button" className="btn-ghost" onClick={() => (setStep(0), setA({}))}>
                  {t("restart")}
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
