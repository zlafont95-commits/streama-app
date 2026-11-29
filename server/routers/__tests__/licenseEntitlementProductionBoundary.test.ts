import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const source = readFileSync("server/routers/license.ts", "utf8");

describe("License entitlement production boundary", () => {
  it("does not expose unverified issuance, activation, device, or validation mutations", () => {
    expect(source).toContain("provider-backed licensing system");
    ["generateKey:", "validate:", "activate:", "deactivate:", "revoke:", "getDetails:", "getUserLicenses:"].forEach(marker => {
      expect(source).not.toContain(marker);
    });
  });
});
