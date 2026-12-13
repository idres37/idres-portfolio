import { validateContact, type ContactValues } from "../../src/lib/contact";
import { hit, isThrottled, json, type Ctx } from "../_lib";

const clip = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * POST /api/contact (application/x-www-form-urlencoded, same fields as the contact form)
 *  - honeypot field "bot-field" → pretend success, store nothing
 *  - optional reCAPTCHA check when RECAPTCHA_SECRET is set
 *  - always saved to KV (key contact:<time>, kept 90 days) as a backup
 *  - emailed to CONTACT_TO_EMAIL through Resend when RESEND_API_KEY is set
 */
export const onRequestPost = async ({ request, env }: Ctx) => {
  if (await isThrottled(env, request, "contact", 5)) return json({ error: "too_many" }, 429);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (clip(form.get("bot-field"), 100)) return json({ ok: true });

  if (env.RECAPTCHA_SECRET) {
    const token = clip(form.get("g-recaptcha-response"), 4000);
    const check = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: env.RECAPTCHA_SECRET, response: token }),
    })
      .then((r) => r.json() as Promise<{ success?: boolean }>)
      .catch(() => ({ success: false }));
    if (!check.success) return json({ error: "captcha" }, 400);
  }

  const values: ContactValues = {
    name: clip(form.get("name"), 120),
    contact: clip(form.get("contact"), 120),
    type: clip(form.get("type"), 40),
    budget: clip(form.get("budget"), 40),
    date: clip(form.get("date"), 40),
    details: clip(form.get("details"), 4000),
  };
  if (Object.keys(validateContact(values)).length) return json({ error: "invalid" }, 400);

  const extra = { language: clip(form.get("language"), 8), source: clip(form.get("source"), 200) };
  const record = { ...values, ...extra, at: new Date().toISOString() };

  let saved = false;
  try {
    await env.DATA.put(`contact:${record.at}:${crypto.randomUUID().slice(0, 8)}`, JSON.stringify(record), { expirationTtl: 60 * 60 * 24 * 90 });
    saved = true;
  } catch {}

  let emailed = false;
  if (env.RESEND_API_KEY && env.CONTACT_TO_EMAIL) {
    const lines = [
      `Name: ${record.name}`,
      `Contact: ${record.contact}`,
      `Project type: ${record.type}`,
      `Budget: ${record.budget || "-"}`,
      `Date: ${record.date || "-"}`,
      `Language: ${record.language || "-"}  ·  From: ${record.source || "-"}`,
      "",
      record.details,
    ];
    const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(record.contact) ? record.contact : undefined;
    emailed = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Portfolio <onboarding@resend.dev>",
        to: [env.CONTACT_TO_EMAIL],
        subject: `New inquiry: ${record.type} — ${record.name}`,
        text: lines.join("\n"),
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    })
      .then((r) => r.ok)
      .catch(() => false);
  }

  if (!saved && !emailed) return json({ error: "unavailable" }, 503);
  await hit(env, request, "contact");
  return json({ ok: true });
};
