/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const registry = readFileSync(resolve(root, "server/routers.ts"), "utf8");
const registeredModules = [...registry.matchAll(/from "\.\/routers\/([^"]+)"/g)].map(match => match[1]);

const hasPersistedContract = (source: string) => /\bgetDb\b|from ["']\.\.\/db\//.test(source);
const hasProviderContract = (source: string) => /stripe|paypal|livekit|pinata/i.test(source);
const hasUnavailableContract = (source: string) => /available:\s*false|configured:\s*false|providerConfigurationRequired|isUnavailable/.test(source);
const persistedServiceModules = new Set(["companion", "companionMultiplayer", "streamaAssistant", "petMemeCard", "legal"]);

describe("active router production contract inventory", () => {
  it("classifies every registered router as persisted, verified-provider, or explicitly unavailable", () => {
    expect(registeredModules.length).toBeGreaterThan(50);
    registeredModules.forEach(module => {
      const source = readFileSync(resolve(root, `server/routers/${module}.ts`), "utf8");
      expect(
        hasPersistedContract(source) || persistedServiceModules.has(module) || hasProviderContract(source) || hasUnavailableContract(source),
        `${module} lacks a persisted-data, provider, or explicit-unavailable contract`
      ).toBe(true);
    });
  });

  it("retains truthful boundaries for known provider-gated and retired feature families", () => {
    const contracts = readFileSync(resolve(root, "ACTIVE_ROUTER_PRODUCTION_CONTRACTS.md"), "utf8");
    ["Stripe", "PayPal", "LiveKit", "Pinata/IPFS", "Explicitly unavailable"].forEach(term => expect(contracts).toContain(term));
    expect(contracts).toContain("does not claim that an external provider is live");
  });
});
