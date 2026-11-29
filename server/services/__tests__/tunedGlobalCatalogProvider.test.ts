import { describe, expect, it } from "vitest";
import { getTunedGlobalCatalogProvider, getTunedGlobalConfiguration } from "../tunedGlobalCatalogProvider";

describe("Tuned Global catalog configuration boundary", () => {
  it("stays disabled and reports no catalog items before commercial configuration", async () => {
    const config = getTunedGlobalConfiguration();
    expect(config.enabled).toBe(false);
    expect(config.reason).toContain("licensing approval");

    const result = await getTunedGlobalCatalogProvider().search({ query: "streama" });
    expect(result.sourceConfigured).toBe(false);
    expect(result.items).toEqual([]);
  });
});
