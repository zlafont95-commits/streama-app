import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const sources = [
  "server/routers/license.ts",
  "server/routers/licenseValidation.ts",
  "server/routers/ownerLicense.ts",
  "server/routers/licenseEnforcement.ts",
  "server/routers/adminLicense.ts",
].map(path => readFileSync(path, "utf8"));

describe("Licensing routers production boundary", () => {
  it("exposes only truthful provider-unavailable status operations", () => {
    sources.forEach(source => {
      expect(source).toContain("available: false");
      expect(source).toContain("provider-backed licensing");
    });

    const legacyOperations = ["generateKey:", "validateKey:", "activateDevice:", "generateLicense:", "validateOnStartup:"];
    sources.forEach(source => legacyOperations.forEach(operation => expect(source).not.toContain(operation)));
  });
});
