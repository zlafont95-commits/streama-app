import { describe, expect, it } from "vitest";
import { clampBenefitCount, formatProductDraft, formatSocialDraft } from "@/lib/sidecarStudio";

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
});
