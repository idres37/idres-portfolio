import { describe, expect, it } from "vitest";
import { isRealUrl, socialLinks } from "@/lib/social";

describe("social links", () => {
  it("accepts real profile URLs", () => {
    expect(isRealUrl("https://www.instagram.com/idres_alsharif")).toBe(true);
    expect(isRealUrl("https://www.behance.net/someone")).toBe(true);
    expect(isRealUrl("http://youtube.com/@someone")).toBe(true);
  });

  it("hides empty, placeholder and malformed values", () => {
    for (const v of ["", undefined, null, "https://www.linkedin.com/in/idres-placeholder", "https://example.com/x", "instagram.com/x", "javascript:alert(1)", "https://nodot"])
      expect(isRealUrl(v)).toBe(false);
  });

  it("only lists profiles that are filled in, in a fixed order", () => {
    const links = socialLinks();
    for (const l of links) expect(isRealUrl(l.href)).toBe(true);
    const order = ["instagram", "youtube", "behance", "linkedin"];
    const idx = links.map((l) => order.indexOf(l.key));
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });
});
