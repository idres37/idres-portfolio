import { describe, expect, it } from "vitest";
import { estimateQuote, formatMoney } from "@/lib/quote";
import { pricing, type QuoteService } from "@/config/pricing";

const service: QuoteService = {
  id: "test",
  label: { ar: "اختبار", en: "Test" },
  base: [1000, 2000],
  durations: [
    { id: "half", label: { ar: "نصف", en: "Half" }, factor: 1 },
    { id: "full", label: { ar: "كامل", en: "Full" }, factor: 1.5 },
  ],
  deliverables: [
    { id: "extra", label: { ar: "إضافة", en: "Extra" }, price: 200 },
    { id: "photo", label: { ar: "صورة", en: "Photo" }, price: 30, perUnit: true, max: 10 },
  ],
};
const p = { ...pricing, services: [service] };

describe("estimateQuote", () => {
  it("returns the base range for the simplest choice", () => {
    const q = estimateQuote({ serviceId: "test", durationId: "half", deliverables: {} }, p)!;
    expect([q.min, q.max]).toEqual([1000, 2000]);
    expect(q.usdMin).toBe(180);
  });

  it("applies duration factor, extras, per-unit caps, travel and rush", () => {
    const q = estimateQuote({ serviceId: "test", durationId: "full", deliverables: { extra: 1, photo: 50 }, travel: true, rush: true }, p)!;
    // (1500 + 200 + 300 + 300) * 1.25 = 2875 → 2900 ; (3000 + 200 + 300 + 800) * 1.25 = 5375 → 5400
    expect([q.min, q.max]).toEqual([2900, 5400]);
    expect(q.lines.find((l) => l.id === "photo")).toEqual({ id: "photo", qty: 10, amount: 300 });
  });

  it("ignores unselected deliverables and returns null for unknown ids", () => {
    expect(estimateQuote({ serviceId: "test", durationId: "half", deliverables: { extra: 0 } }, p)!.lines).toEqual([]);
    expect(estimateQuote({ serviceId: "nope", durationId: "half", deliverables: {} }, p)).toBeNull();
    expect(estimateQuote({ serviceId: "test", durationId: "nope", deliverables: {} }, p)).toBeNull();
  });

  it("every configured service/duration gives min ≤ max", () => {
    for (const s of pricing.services)
      for (const d of s.durations) {
        const q = estimateQuote({ serviceId: s.id, durationId: d.id, deliverables: {} })!;
        expect(q.min).toBeGreaterThan(0);
        expect(q.min).toBeLessThanOrEqual(q.max);
      }
  });
});

describe("formatMoney", () => {
  it("uses Latin digits in both languages", () => {
    expect(formatMoney(1500, "LYD", "en")).toBe("1,500 LYD");
    expect(formatMoney(1500, "LYD", "ar")).toBe("1,500 د.ل");
    expect(formatMoney(270, "USD", "en")).toBe("$270");
  });
});
