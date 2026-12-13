"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { budgets, encodeForm, projectTypes, validateContact, type ContactErrors, type ContactValues } from "@/lib/contact";
import { track } from "@/lib/analytics";
import { whatsappUrl, type Locale } from "@/lib/whatsapp";
import { Icon } from "@/components/Icon";

const RECAPTCHA_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";

declare global {
  interface Window {
    grecaptcha?: { render: (el: HTMLElement, o: { sitekey: string; theme: string }) => number; getResponse: (id?: number) => string; reset: (id?: number) => void };
    __onRecaptcha?: () => void;
  }
}

const empty: ContactValues = { name: "", contact: "", type: "", budget: "", date: "", details: "" };

/**
 * Netlify Forms (AJAX) — detected at deploy time from public/__forms.html.
 * Spam protection: honeypot + Netlify's Akismet filter + optional reCAPTCHA v2
 * (loaded lazily on first interaction, so it never slows the page).
 */
export function ContactForm() {
  const t = useTranslations("contact");
  const locale = useLocale() as Locale;
  const [values, setValues] = useState<ContactValues>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [source, setSource] = useState("");
  const successRef = useRef<HTMLDivElement>(null);
  const captchaRef = useRef<HTMLDivElement>(null);
  const captchaId = useRef<number | null>(null);
  const captchaLoading = useRef(false);

  // Prefill from ?type=&budget=&details=&project= (quote builder, package cards, project pages)
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time prefill from the URL after hydration (static export)
    setValues((v) => ({
      ...v,
      type: projectTypes.includes(q.get("type") as never) ? q.get("type")! : v.type,
      budget: budgets.includes(q.get("budget") as never) ? q.get("budget")! : v.budget,
      details: q.get("details") ?? v.details,
    }));
    setSource(q.get("project") || q.get("package") || "");
  }, []);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  function loadCaptcha() {
    if (!RECAPTCHA_KEY || captchaLoading.current) return;
    captchaLoading.current = true;
    window.__onRecaptcha = () => {
      if (captchaRef.current && window.grecaptcha)
        captchaId.current = window.grecaptcha.render(captchaRef.current, { sitekey: RECAPTCHA_KEY, theme: "dark" });
    };
    const s = document.createElement("script");
    s.src = `https://www.google.com/recaptcha/api.js?onload=__onRecaptcha&render=explicit&hl=${locale}`;
    s.async = true;
    document.head.appendChild(s);
  }

  const set = (k: keyof ContactValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errs = validateContact(values);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`cf-${first}`)?.focus();
      return;
    }
    const form = e.currentTarget;
    const honeypot = (form.elements.namedItem("bot-field") as HTMLInputElement)?.value ?? "";
    const captcha = RECAPTCHA_KEY && window.grecaptcha ? window.grecaptcha.getResponse(captchaId.current ?? undefined) : "";

    setStatus("sending");
    try {
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encodeForm({
          "form-name": "contact",
          "bot-field": honeypot,
          ...values,
          language: locale,
          source,
          ...(captcha ? { "g-recaptcha-response": captcha } : {}),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("Contact Submit", { type: values.type || "unknown" });
      setStatus("success");
      setValues(empty);
    } catch {
      setStatus("error");
      if (RECAPTCHA_KEY && window.grecaptcha) window.grecaptcha.reset(captchaId.current ?? undefined);
    }
  }

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="card p-8 text-center outline-none sm:p-12" data-testid="form-success">
        <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
          <Icon name="check" size={28} />
        </span>
        <h3 className="text-xl">{t("successTitle")}</h3>
        <p className="mx-auto mt-3 max-w-md text-muted">{t("successBody")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={whatsappUrl(locale)} target="_blank" rel="noopener noreferrer" className="btn-primary">
            <Icon name="whatsapp" size={18} /> WhatsApp
          </a>
          <button type="button" className="btn-ghost" onClick={() => setStatus("idle")}>
            {t("another")}
          </button>
        </div>
      </div>
    );
  }

  const err = (k: keyof ContactValues) =>
    errors[k] ? (
      <p id={`cf-${k}-err`} className="mt-2 text-sm text-danger" data-testid={`err-${k}`}>
        {t(errors[k]!)}
      </p>
    ) : null;
  const aria = (k: keyof ContactValues) => ({
    id: `cf-${k}`,
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `cf-${k}-err` : undefined,
  });

  return (
    <form
      name="contact"
      method="POST"
      data-netlify="true"
      netlify-honeypot="bot-field"
      noValidate
      onSubmit={onSubmit}
      onFocus={loadCaptcha}
      className="grid gap-5 sm:grid-cols-2"
      data-testid="contact-form"
    >
      <input type="hidden" name="form-name" value="contact" />
      <p className="hidden" aria-hidden="true">
        <label>
          Don&apos;t fill this out: <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <div>
        <label htmlFor="cf-name" className="label">
          {t("name")} <span className="text-accent" aria-hidden="true">*</span>
        </label>
        <input {...aria("name")} className="field" autoComplete="name" value={values.name} onChange={set("name")} required />
        {err("name")}
      </div>
      <div>
        <label htmlFor="cf-contact" className="label">
          {t("email")} <span className="text-accent" aria-hidden="true">*</span>
        </label>
        <input {...aria("contact")} className="field" autoComplete="email" inputMode="email" dir="ltr" value={values.contact} onChange={set("contact")} required />
        {err("contact")}
      </div>
      <div>
        <label htmlFor="cf-type" className="label">
          {t("type")} <span className="text-accent" aria-hidden="true">*</span>
        </label>
        <select {...aria("type")} className="field" value={values.type} onChange={set("type")} required>
          <option value="">—</option>
          {projectTypes.map((p) => (
            <option key={p} value={p}>
              {t(`typeOptions.${p}`)}
            </option>
          ))}
        </select>
        {err("type")}
      </div>
      <div>
        <label htmlFor="cf-budget" className="label">
          {t("budget")}
        </label>
        <select {...aria("budget")} className="field" value={values.budget} onChange={set("budget")}>
          <option value="">—</option>
          {budgets.map((b) => (
            <option key={b} value={b}>
              {t(`budgetOptions.${b}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="cf-date" className="label">
          {t("date")}
        </label>
        <input {...aria("date")} type="date" className="field" value={values.date} onChange={set("date")} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="cf-details" className="label">
          {t("details")} <span className="text-accent" aria-hidden="true">*</span>
        </label>
        <textarea {...aria("details")} rows={5} className="field" placeholder={t("detailsHint")} value={values.details} onChange={set("details")} required />
        {err("details")}
      </div>

      {RECAPTCHA_KEY && <div ref={captchaRef} className="sm:col-span-2" data-netlify-recaptcha="true" />}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">{t("privacyNote")}</p>
        <button type="submit" className="btn-primary" disabled={status === "sending"} data-testid="submit">
          {status === "sending" ? t("sending") : t("submit")}
        </button>
      </div>
      {status === "error" && (
        <p role="alert" className="text-sm text-danger sm:col-span-2" data-testid="form-error">
          {t("error")}
        </p>
      )}
    </form>
  );
}
