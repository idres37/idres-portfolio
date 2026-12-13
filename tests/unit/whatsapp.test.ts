import { describe, expect, it } from "vitest";
import { whatsappMessage, whatsappUrl } from "@/lib/whatsapp";

describe("whatsapp", () => {
  it("builds a wa.me link with digits only and an encoded message", () => {
    const url = whatsappUrl("en", { type: "general" }, "+218 91-000 0000");
    expect(url.startsWith("https://wa.me/218910000000?text=")).toBe(true);
    expect(decodeURIComponent(url.split("text=")[1])).toBe(whatsappMessage("en"));
  });

  it("is context-aware in both languages", () => {
    expect(whatsappMessage("en", { type: "project", title: "Saffron Kitchen" })).toContain('"Saffron Kitchen"');
    expect(whatsappMessage("ar", { type: "package", title: "باقة الريلز" })).toContain("باقة الريلز");
    expect(whatsappMessage("en", { type: "quote", summary: "Reels · 1,500–2,500 LYD" })).toContain("1,500–2,500 LYD");
    expect(whatsappMessage("en", { type: "hire" })).toMatch(/job opportunity/);
  });
});
