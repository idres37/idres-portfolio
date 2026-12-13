/**
 * "Which package fits my project?" — a rule-based guided questionnaire.
 * No external AI API: deterministic, instant, free, and easy to tune here.
 */
export type Goal = "social" | "trust" | "photos" | "brand" | "edit";
export type Frequency = "monthly" | "once";
export type Budget = "low" | "mid" | "high";

export type FinderAnswer = { goal: Goal; frequency: Frequency; budget: Budget };
export type FinderResult = {
  packageId: string;
  reason: "reasonReels" | "reasonFilm" | "reasonPhoto" | "reasonBrand" | "reasonEdit";
  budgetNote: boolean;
  /** quote-builder service id to prefill */
  service: string;
};

/** Minimum budget bucket each package realistically needs. */
const needs: Record<string, Budget> = {
  "reels-starter": "mid",
  "brand-film": "high",
  "product-photo": "low",
  "edit-only": "low",
  identity: "mid",
};
const rank: Record<Budget, number> = { low: 0, mid: 1, high: 2 };

export function recommend(a: FinderAnswer): FinderResult {
  let packageId: string;
  let reason: FinderResult["reason"];
  let service: string;

  switch (a.goal) {
    case "social":
      packageId = "reels-starter";
      reason = "reasonReels";
      service = "reels";
      break;
    case "trust":
      // A monthly need for trust content on a small budget → reels; otherwise a film.
      if (a.frequency === "monthly" && a.budget !== "high") {
        packageId = "reels-starter";
        reason = "reasonReels";
        service = "reels";
      } else {
        packageId = "brand-film";
        reason = "reasonFilm";
        service = "video";
      }
      break;
    case "photos":
      packageId = "product-photo";
      reason = "reasonPhoto";
      service = "photography";
      break;
    case "brand":
      packageId = "identity";
      reason = "reasonBrand";
      service = "branding";
      break;
    default:
      packageId = "edit-only";
      reason = "reasonEdit";
      service = "editing";
  }

  return { packageId, reason, service, budgetNote: rank[a.budget] < rank[needs[packageId]] };
}
