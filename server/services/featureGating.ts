export type Plan = "free" | "premium";
export type GatedFeature = "audioGeneration" | "visualGeneration" | "offlineLibrary" | "customVoices";

export const PLAN_LIMITS = {
  free: {
    audioCharactersPerMonth: 10_000,
    visualScenesPerBook: 3,
    offlineBooks: 1,
    customVoices: false,
  },
  premium: {
    audioCharactersPerMonth: 100_000,
    visualScenesPerBook: 50,
    offlineBooks: 25,
    customVoices: true,
  },
} as const;

export function canUseFeature(plan: Plan, feature: GatedFeature): boolean {
  if (plan === "premium") return true;
  return feature === "audioGeneration" || feature === "visualGeneration" || feature === "offlineLibrary";
}

export function getPlanSummary(plan: Plan) {
  return {
    plan,
    limits: PLAN_LIMITS[plan],
    features: {
      audioGeneration: canUseFeature(plan, "audioGeneration"),
      visualGeneration: canUseFeature(plan, "visualGeneration"),
      offlineLibrary: canUseFeature(plan, "offlineLibrary"),
      customVoices: canUseFeature(plan, "customVoices"),
    },
  };
}
