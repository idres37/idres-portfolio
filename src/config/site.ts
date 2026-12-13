/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIG — the one file to edit for contact details,
 *  availability and integrations.
 *  Everything marked  TODO(placeholder)  must be replaced.
 * ─────────────────────────────────────────────────────────────
 */

import settings from "../../content/settings.json";

type Status = "available" | "limited" | "booked";

/*
 * Contact details, availability, social links and numbers now live in
 * content/settings.json — edit them from the dashboard (/admin/ → Settings).
 */
export const site = {
  /** Production URL, no trailing slash. Overridden by NEXT_PUBLIC_SITE_URL. */
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://idres-alsharif.e-alsharife.workers.dev",

  name: settings.name,
  shortName: "Idres",

  /** Header badge + contact page. */
  availability: { ...settings.availability, status: settings.availability.status as Status },

  contact: settings.contact,

  social: settings.social,

  location: {
    primary: settings.location.primary,
    secondary: settings.location.secondary,
    region: "Cyrenaica",
    country: "LY",
    /** Approx. city centre — used in LocalBusiness schema only. */
    geo: { lat: 32.1167, lng: 20.0667 },
    servesGulf: true,
  },

  /** Hero showreel. Host the MP4 on Bunny/Cloudflare Stream/Vimeo — not in the repo. Empty = poster only. */
  showreel: {
    mp4: process.env.NEXT_PUBLIC_SHOWREEL_MP4 || "", // e.g. https://vz-xxxx.b-cdn.net/showreel-720p.mp4
    poster: "/uploads/site/showreel-poster.jpg",
    /** Full showreel on YouTube (opens in lightbox). */
    youtubeId: settings.showreelYoutubeId,
  },

  /** Hire-me page: short English intro video (YouTube id). */
  introVideoYoutubeId: settings.introVideoYoutubeId,

  /** CV PDF in /public. Regenerate with `npm run cv:pdf`. */
  cvPdf: "/cv/idres-alsharif-cv.pdf",

  /** Booking: Cal.com username/event, e.g. "idres/30min". Empty = hide calendar embed. */
  calLink: process.env.NEXT_PUBLIC_CAL_LINK || "",

  /** Years since first paid project — used in the results strip. */
  stats: settings.stats,
} as const;

export type Site = typeof site;
