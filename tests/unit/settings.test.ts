import { describe, expect, it } from "vitest";
import settings from "../../content/settings.json";
import pricing from "../../content/pricing.json";

// These files are edited from the dashboard (/admin/), so guard their shape.
describe("dashboard-edited settings", () => {
  it("has a valid WhatsApp number and availability status", () => {
    expect(settings.contact.whatsapp).toMatch(/^[0-9]{8,15}$/);
    expect(["available", "limited", "booked"]).toContain(settings.availability.status);
    for (const v of Object.values(settings.stats)) expect(Number.isFinite(v) && v >= 0).toBe(true);
  });

  it("has coherent prices", () => {
    expect(pricing.usdRate).toBeGreaterThan(0);
    expect(pricing.travel).toHaveLength(2);
    for (const s of pricing.services) {
      expect(s.base).toHaveLength(2);
      expect(s.base[0]).toBeLessThanOrEqual(s.base[1]);
      expect(s.durations.length).toBeGreaterThan(0);
      for (const d of s.durations) expect(d.factor).toBeGreaterThan(0);
    }
  });
});
