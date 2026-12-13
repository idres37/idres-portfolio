import { pricing as defaultPricing, type Pricing, type QuoteService } from "@/config/pricing";

export type QuoteInput = {
  serviceId: string;
  durationId: string;
  /** deliverable id → quantity (1 for on/off extras, 0 = not selected) */
  deliverables: Record<string, number>;
  travel?: boolean;
  rush?: boolean;
};

export type QuoteResult = {
  service: QuoteService;
  min: number;
  max: number;
  usdMin: number;
  usdMax: number;
  lines: { id: string; qty: number; amount: number }[];
};

const roundStep = (n: number, step: number) => Math.round(n / step) * step;

/**
 * Pure price-range calculator used by the Quote Builder.
 * Returns null when the service/duration ids are unknown.
 */
export function estimateQuote(input: QuoteInput, pricing: Pricing = defaultPricing): QuoteResult | null {
  const service = pricing.services.find((s) => s.id === input.serviceId);
  if (!service) return null;
  const duration = service.durations.find((d) => d.id === input.durationId);
  if (!duration) return null;

  let min = service.base[0] * duration.factor;
  let max = service.base[1] * duration.factor;
  const lines: QuoteResult["lines"] = [];

  for (const d of service.deliverables) {
    const raw = input.deliverables[d.id] ?? 0;
    if (raw <= 0) continue;
    const qty = d.perUnit ? Math.min(Math.floor(raw), d.max ?? 99) : 1;
    const amount = d.price * qty;
    min += amount;
    max += amount;
    lines.push({ id: d.id, qty, amount });
  }

  if (input.travel) {
    min += pricing.travel[0];
    max += pricing.travel[1];
  }
  if (input.rush) {
    min *= pricing.rushFactor;
    max *= pricing.rushFactor;
  }

  const step = pricing.roundTo;
  const rMin = roundStep(min, step);
  const rMax = Math.max(roundStep(max, step), rMin);
  return {
    service,
    min: rMin,
    max: rMax,
    usdMin: roundStep(rMin * pricing.usdRate, 10),
    usdMax: roundStep(rMax * pricing.usdRate, 10),
    lines,
  };
}

export function formatMoney(n: number, currency: string, locale: "ar" | "en") {
  // Latin digits in both locales — clearer for prices in Libya and the Gulf.
  const num = new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-latn" : "en-US").format(n);
  if (currency === "LYD") return locale === "ar" ? `${num} د.ل` : `${num} LYD`;
  return locale === "ar" ? `${num} $` : `$${num}`;
}
