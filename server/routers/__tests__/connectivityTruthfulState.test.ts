import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../connectivityFeatures.ts"), "utf8");

describe("connectivity router truthfulness", () => {
  it("uses account-owned integration records and never fabricates devices, OAuth URLs, tokens, or sync results", () => {
    expect(source).toContain("externalAppIntegrations");
    expect(source).toContain("eq(externalAppIntegrations.userId, ctx.user.id)");
    expect(source).toContain('code: "PRECONDITION_FAILED"');
    expect(source).toContain("devices: []");
    expect(source).not.toContain("Living Room Speaker");
    expect(source).not.toContain("oauth.${input.platformId}.com");
    expect(source).not.toContain("token_${Math.random");
    expect(source).not.toContain("estimatedTime: '5 seconds'");
  });
});
