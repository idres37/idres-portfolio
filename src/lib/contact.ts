/** Contact form model + pure validation (shared by the form and the unit tests). */

export const projectTypes = ["photography", "video", "editing", "reels", "branding", "job", "other"] as const;
export const budgets = ["lt1000", "1000-3000", "3000-6000", "gt6000", "unsure"] as const;

export type ContactValues = {
  name: string;
  contact: string;
  type: string;
  budget: string;
  date: string;
  details: string;
};

export type ContactErrors = Partial<Record<keyof ContactValues, "required" | "invalidContact" | "tooShort">>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// International or local phone: digits, spaces, +, -, (), at least 7 digits.
const PHONE = /^\+?[\d\s\-()]{7,20}$/;

export function isValidContact(v: string) {
  const s = v.trim();
  if (EMAIL.test(s)) return true;
  return PHONE.test(s) && s.replace(/\D/g, "").length >= 7;
}

export function validateContact(v: ContactValues): ContactErrors {
  const e: ContactErrors = {};
  if (!v.name.trim()) e.name = "required";
  if (!v.contact.trim()) e.contact = "required";
  else if (!isValidContact(v.contact)) e.contact = "invalidContact";
  if (!v.type) e.type = "required";
  if (!v.details.trim()) e.details = "required";
  else if (v.details.trim().length < 10) e.details = "tooShort";
  return e;
}

/** application/x-www-form-urlencoded body, as the /api/contact function expects. */
export function encodeForm(data: Record<string, string>) {
  return Object.entries(data)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");
}
