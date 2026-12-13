/**
 * ─────────────────────────────────────────────────────────────
 *  PRICING CONFIG — drives the Instant Quote Builder.
 *  All prices are in LYD. USD is computed with `usdRate`.
 *  TODO(placeholder): replace with your real price list.
 * ─────────────────────────────────────────────────────────────
 */

import pricingData from "../../content/pricing.json";

export type Localized = { ar: string; en: string };

export type QuoteService = {
  id: string;
  label: Localized;
  /** Price range for the base unit (one shoot / one video). */
  base: [min: number, max: number];
  /** Duration options. `factor` multiplies the base range. */
  durations: { id: string; label: Localized; factor: number }[];
  /** Optional extras. `price` is added once; `perUnit` is multiplied by quantity. */
  deliverables: {
    id: string;
    label: Localized;
    price: number;
    perUnit?: boolean;
    max?: number;
  }[];
};

export type Pricing = {
  currency: string;
  usdRate: number;
  roundTo: number;
  travel: [number, number];
  rushFactor: number;
  services: QuoteService[];
};

/* Prices live in content/pricing.json — edit them from the dashboard (/admin/ → Prices). */
export const pricing = pricingData as Pricing;
