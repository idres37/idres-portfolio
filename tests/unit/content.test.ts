import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { getProjects, getProjectSlugs, validateAllContent } from "@/lib/content";

describe("content", () => {
  it("every JSON file matches its schema", () => {
    expect(() => validateAllContent()).not.toThrow();
  });

  it("projects exist in both languages with alt texts", () => {
    for (const locale of ["ar", "en"] as const)
      for (const p of getProjects(locale)) {
        expect(p.title.length).toBeGreaterThan(0);
        expect(p.coverAlt.length).toBeGreaterThan(0);
        for (const g of p.gallery) expect(g.alt.length).toBeGreaterThan(0);
      }
  });

  it("file names match the slug field (used by the CMS)", () => {
    for (const slug of getProjectSlugs()) {
      const json = JSON.parse(fs.readFileSync(`content/projects/${slug}.json`, "utf8"));
      expect(json.slug ?? slug).toBe(slug);
    }
  });

  it("every referenced image exists in public/", () => {
    const missing: string[] = [];
    const walk = (v: unknown) => {
      if (typeof v === "string" && v.startsWith("/uploads/") && /\.(jpe?g|png|webp|svg)$/.test(v)) {
        if (!fs.existsSync(`public${v}`)) missing.push(v);
      } else if (v && typeof v === "object") Object.values(v).forEach(walk);
    };
    for (const dir of ["content", "content/projects", "content/journal"])
      for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) walk(JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8")));
    expect(missing).toEqual([]);
  });
});

describe("translations", () => {
  it("ar.json and en.json have the same keys", async () => {
    const keys = (o: object, pre = ""): string[] =>
      Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v, `${pre}${k}.`) : [`${pre}${k}`]));
    const ar = keys((await import("@/messages/ar.json")).default).sort();
    const en = keys((await import("@/messages/en.json")).default).sort();
    expect(ar.filter((k) => !en.includes(k))).toEqual([]);
    expect(en.filter((k) => !ar.includes(k))).toEqual([]);
  });
});
