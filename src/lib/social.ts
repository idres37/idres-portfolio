import { site } from "@/config/site";

export type SocialKey = "instagram" | "youtube" | "behance" | "linkedin";

const LABELS: Record<SocialKey, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  behance: "Behance",
  linkedin: "LinkedIn",
};

/** Display order (top bar, footer, mobile menu). */
const ORDER: SocialKey[] = ["instagram", "youtube", "behance", "linkedin"];

/** A link counts only when it is a real http(s) URL — placeholders and empty fields are hidden. */
export function isRealUrl(url: string | undefined | null): url is string {
  return !!url && /^https?:\/\/[^\s]+\.[^\s]+/i.test(url) && !/placeholder|example\.(com|org)/i.test(url);
}

/**
 * Social profiles that are filled in (dashboard → Settings → Social links).
 * A profile appears on the site as soon as its URL is set, and disappears when the field is emptied.
 */
export function socialLinks() {
  const social = site.social as Partial<Record<SocialKey, string>>;
  return ORDER.map((key) => ({ key, href: social[key] ?? "", label: LABELS[key] })).filter((l) => isRealUrl(l.href));
}

/** For schema.org sameAs and the vCard. */
export const socialUrls = () => socialLinks().map((l) => l.href);
