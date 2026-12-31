export type SidecarProductDraft = {
  name: string;
  tagline: string;
  price: string;
  description: string;
  benefits: string[];
};

export type SidecarSocialDraft = {
  platform: string;
  channel: string;
  caption: string;
  callToAction: string;
  hashtags: string;
};

export type SidecarStoryDraft = {
  storyTitle: string;
  logline: string;
  source: "live_provider" | "template_fallback";
  provider: string | null;
  model: string | null;
  beats: Array<{ title: string; text: string; visualCue: string }>;
};

const clean = (value: string) => value.trim();

export function formatProductDraft(draft: SidecarProductDraft): string {
  const benefits = draft.benefits.map(clean).filter(Boolean);
  return [
    `PRODUCT CONCEPT: ${clean(draft.name) || "Untitled concept"}`,
    `TAGLINE: ${clean(draft.tagline) || "—"}`,
    `PRICE IDEA: ${clean(draft.price) || "—"}`,
    "",
    clean(draft.description) || "No description yet.",
    ...(benefits.length ? ["", "KEY BENEFITS", ...benefits.map(benefit => `• ${benefit}`)] : []),
    "",
    "LOCAL DRAFT — REVIEW REQUIRED — NO SHOPIFY ACCESS",
  ].join("\n");
}

export function formatSocialDraft(draft: SidecarSocialDraft): string {
  const hashtags = clean(draft.hashtags)
    .split(/\s+/)
    .filter(Boolean)
    .map(tag => (tag.startsWith("#") ? tag : `#${tag}`))
    .join(" ");
  return [
    `[${clean(draft.platform) || "Social"} · ${clean(draft.channel) || "Draft"}]`,
    "",
    clean(draft.caption) || "Write a caption to preview it here.",
    "",
    clean(draft.callToAction) ? `CTA: ${clean(draft.callToAction)}` : "",
    hashtags,
    "",
    "LOCAL DRAFT — REVIEW REQUIRED — NOT PUBLISHED",
  ]
    .filter((line, index, lines) => line || (index > 0 && index < lines.length - 1))
    .join("\n");
}

export function formatStoryDraft(draft: SidecarStoryDraft): string {
  const source = draft.source === "live_provider"
    ? `LIVE PROVIDER OUTPUT — ${draft.provider ?? "provider"} (${draft.model ?? "model not reported"})`
    : "TEMPLATE PREVIEW — NOT AI-GENERATED";
  return [
    `STORY: ${clean(draft.storyTitle) || "Untitled story"}`,
    `LOGLINE: ${clean(draft.logline) || "—"}`,
    `SOURCE: ${source}`,
    ...draft.beats.flatMap((beat, index) => [
      "",
      `${index + 1}. ${clean(beat.title) || `Act ${index + 1}`}`,
      clean(beat.text),
      clean(beat.visualCue) ? `VISUAL CUE: ${clean(beat.visualCue)}` : "",
    ]),
    "",
    "REVIEW BEFORE USE — NOT PUBLISHED",
  ].filter(Boolean).join("\n");
}

export function clampBenefitCount(benefits: string[], count: number): string[] {
  return Array.from({ length: count }, (_, index) => benefits[index] ?? "");
}
