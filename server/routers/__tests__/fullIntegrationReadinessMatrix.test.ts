import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const registry = readFileSync(resolve(root, "server/routers.ts"), "utf8");
const matrix = readFileSync(resolve(root, "STREAMA_FULL_INTEGRATION_READINESS_MATRIX.md"), "utf8");
const registeredModules = [...registry.matchAll(/from "\.\/routers\/([^"]+)"/g)].map(match => match[1]);

describe("full integration readiness matrix", () => {
  it("covers every active feature-router integration in the documented 35-plus platform inventory", () => {
    expect(registeredModules).toHaveLength(66);
    expect(matrix).toContain("**66 active feature-router modules**");
    registeredModules.forEach(module => expect(matrix).toContain(`\`${module}\``));
  });

  it("records the provider, deployment, device, and explicit-unavailability boundaries required for truthful launch claims", () => {
    ["Repository verified", "Provider gated", "Deployment/device gated", "Explicitly unavailable", "PayPal", "Stripe", "LiveKit", "Railway", "Cloudflare", "Workers Paid Containers"].forEach(term => expect(matrix).toContain(term));
    expect(matrix).toContain("does not use mock catalog, rights, payment, or social outcomes");
  });
});
