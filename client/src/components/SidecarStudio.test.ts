import { describe, expect, it } from "vitest";
import { clampBenefitCount, formatProductDraft, formatSocialDraft, formatStoryDraft } from "@/lib/sidecarStudio";

describe("Sidecar local draft helpers", () => {
  it("formats a product concept without implying provider access", () => {
    const output = formatProductDraft({
      name: "  Night Hoodie ",
      tagline: "Soft signal",
      price: "$68",
      description: "Made for late listening.",
      benefits: [" Brushed cotton ", "", "Embroidered mark"],
    });

    expect(output).toContain("PRODUCT CONCEPT: Night Hoodie");
    expect(output).toContain("• Brushed cotton");
    expect(output).not.toContain("• \n");
    expect(output).toContain("LOCAL DRAFT — REVIEW REQUIRED — NO SHOPIFY ACCESS");
  });

  it("normalizes hashtag input and labels the post as unpublished", () => {
    const output = formatSocialDraft({
      platform: "Instagram",
      channel: "Feed post",
      caption: "A new idea.",
      callToAction: "Review this first.",
      hashtags: "#streama merch #listening",
    });

    expect(output).toContain("[Instagram · Feed post]");
    expect(output).toContain("#streama #merch #listening");
    expect(output).toContain("LOCAL DRAFT — REVIEW REQUIRED — NOT PUBLISHED");
  });

  it("keeps a predictable number of editable benefit rows", () => {
    expect(clampBenefitCount(["One"], 3)).toEqual(["One", "", ""]);
    expect(clampBenefitCount(["One", "Two", "Three"], 2)).toEqual(["One", "Two"]);
  });

  it("labels story exports by source instead of calling templates AI-generated", () => {
    const template = formatStoryDraft({
      storyTitle: "A Small Lantern",
      logline: "A traveler finds a path home.",
      source: "template_fallback",
      provider: null,
      model: null,
      beats: [{ title: "The First Step", text: "The traveler steps into the rain.", visualCue: "A lantern in blue rain." }],
    });
    expect(template).toContain("TEMPLATE PREVIEW — NOT AI-GENERATED");
    expect(template).toContain("REVIEW BEFORE USE — NOT PUBLISHED");

    const live = formatStoryDraft({
      storyTitle: "A Small Lantern",
      logline: "A traveler finds a path home.",
      source: "live_provider",
      provider: "Google Gemini API",
      model: "gemini-3.8-flash",
      beats: [{ title: "The First Step", text: "The traveler steps into the rain.", visualCue: "A lantern in blue rain." }],
    });
    expect(live).toContain("LIVE PROVIDER OUTPUT — Google Gemini API (gemini-3.8-flash)");
  });
});
