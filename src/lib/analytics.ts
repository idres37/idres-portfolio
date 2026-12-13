/**
 * Privacy-friendly analytics (Plausible or Umami — no cookies, no banner needed).
 * Configure ONE of them in .env:
 *   NEXT_PUBLIC_PLAUSIBLE_DOMAIN=yourdomain.com
 *   NEXT_PUBLIC_UMAMI_WEBSITE_ID=…  (+ NEXT_PUBLIC_UMAMI_SRC)
 */
export type EventName =
  | "Project Click"
  | "WhatsApp Click"
  | "Quote Built"
  | "Contact Submit"
  | "CV Download"
  | "Video Play"
  | "Language Switch"
  | "Portfolio PDF";

type Props = Record<string, string | number | boolean>;

declare global {
  interface Window {
    plausible?: ((event: string, opts?: { props?: Props }) => void) & { q?: unknown[] };
    umami?: { track: (event: string, data?: Props) => void };
  }
}

export function track(event: EventName, props?: Props) {
  if (typeof window === "undefined") return;
  try {
    if (window.plausible) window.plausible(event, props ? { props } : undefined);
    else if (window.umami) window.umami.track(event, props);
  } catch {
    /* analytics must never break the page */
  }
}

export const analyticsConfig = {
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || "",
  plausibleSrc: process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || "https://plausible.io/js/script.outbound-links.tagged-events.js",
  umamiId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || "",
  umamiSrc: process.env.NEXT_PUBLIC_UMAMI_SRC || "https://cloud.umami.is/script.js",
};
