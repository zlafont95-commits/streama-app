import { describe, expect, it } from "vitest";
import { UnconfiguredCatalogProvider } from "../catalogProvider";

describe("UnconfiguredCatalogProvider", () => {
  it("does not manufacture catalog items or playback rights", async () => {
    const result = await new UnconfiguredCatalogProvider().search({ query: "anything", territory: "US" });

    expect(result.items).toEqual([]);
    expect(result.sourceConfigured).toBe(false);
    expect(result.message).toContain("licensed catalog provider");
  });
});
