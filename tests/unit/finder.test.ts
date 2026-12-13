import { describe, expect, it } from "vitest";
import { recommend, type Budget, type Frequency, type Goal } from "@/lib/finder";
import services from "../../content/services.json";

const ids = new Set(services.packages.map((p) => p.id));

describe("package finder", () => {
  it("always recommends a package that exists in content/services.json", () => {
    for (const goal of ["social", "trust", "photos", "brand", "edit"] as Goal[])
      for (const frequency of ["monthly", "once"] as Frequency[])
        for (const budget of ["low", "mid", "high"] as Budget[]) expect(ids.has(recommend({ goal, frequency, budget }).packageId)).toBe(true);
  });

  it("maps goals to sensible packages", () => {
    expect(recommend({ goal: "social", frequency: "monthly", budget: "mid" }).packageId).toBe("reels-starter");
    expect(recommend({ goal: "trust", frequency: "once", budget: "high" }).packageId).toBe("brand-film");
    expect(recommend({ goal: "photos", frequency: "once", budget: "low" }).budgetNote).toBe(false);
    expect(recommend({ goal: "trust", frequency: "once", budget: "low" }).budgetNote).toBe(true);
  });
});
