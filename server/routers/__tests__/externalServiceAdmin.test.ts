/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getExternalServiceConfigurationStatus, testExternalServiceConnection } from "../externalServiceAdmin";
import { appRouter } from "../../routers";
import type { TrpcContext } from "../../_core/context";

const originalOwnerOpenId = process.env.OWNER_OPEN_ID;

function callerContext(openId: string): TrpcContext {
  return {
    user: {
      id: 1,
      openId,
      name: "Test owner",
      email: null,
      loginMethod: "test",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

afterEach(() => {
  if (originalOwnerOpenId === undefined) delete process.env.OWNER_OPEN_ID;
  else process.env.OWNER_OPEN_ID = originalOwnerOpenId;
});

describe("external service administration", () => {
  it("returns configuration presence only and never returns environment values", () => {
    const status = getExternalServiceConfigurationStatus({
      LIVEKIT_URL: "wss://private.example.invalid",
      LIVEKIT_API_KEY: "livekit-key-sentinel",
      LIVEKIT_API_SECRET: "livekit-secret-sentinel",
      PINATA_JWT: "pinata-secret-sentinel",
      PAYPAL_CLIENT_ID: "paypal-client-sentinel",
      PAYPAL_CLIENT_SECRET: "paypal-secret-sentinel",
      PAYPAL_PLAN_FAMILY: "family-plan-sentinel",
      PAYPAL_PLAN_MONTHLY: "monthly-plan-sentinel",
      PAYPAL_PLAN_STUDENT: "student-plan-sentinel",
      PAYPAL_PLAN_YEARLY: "yearly-plan-sentinel",
      STRIPE_SECRET_KEY: "stripe-secret-sentinel",
      STRIPE_WEBHOOK_SECRET: "stripe-webhook-sentinel",
      VITE_STRIPE_PUBLISHABLE_KEY: "stripe-publishable-sentinel",
    });

    expect(status.services.find(service => service.id === "livekit")?.secureSettingsPresent).toBe(true);
    expect(status.services.find(service => service.id === "ipfs")?.secureSettingsPresent).toBe(true);
    expect(status.services.find(service => service.id === "paypal")?.secureSettingsPresent).toBe(true);
    expect(status.services.find(service => service.id === "stripe")?.secureSettingsPresent).toBe(true);

    const serialized = JSON.stringify(status);
    expect(serialized).not.toContain("sentinel");
    expect(serialized).not.toContain("private.example.invalid");
  });

  it("requires the application owner even when an account has the administrator role", async () => {
    process.env.OWNER_OPEN_ID = "actual-owner";
    const caller = appRouter.createCaller(callerContext("administrator-but-not-owner"));
    await expect(caller.externalServiceAdmin.getConfigurationStatus()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("runs only a configured provider's injected read-only authorization check and returns no provider data", async () => {
    const livekit = vi.fn().mockResolvedValue(true);
    const result = await testExternalServiceConnection(
      "livekit",
      { LIVEKIT_URL: "wss://private.example.invalid", LIVEKIT_API_KEY: "key", LIVEKIT_API_SECRET: "secret" },
      { livekit, ipfs: vi.fn(), paypal: vi.fn(), stripe: vi.fn() },
    );

    expect(livekit).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ serviceId: "livekit", state: "verified" });
    expect(JSON.stringify(result)).not.toContain("private.example.invalid");
    expect(JSON.stringify(result)).not.toContain("secret");
  });

  it("does not call a provider when required secure settings are absent or no side-effect-free probe is approved", async () => {
    const dependencies = { livekit: vi.fn(), ipfs: vi.fn(), paypal: vi.fn(), stripe: vi.fn() };
    const notConfigured = await testExternalServiceConnection("stripe", {}, dependencies);
    const unavailable = await testExternalServiceConnection("catalog", {}, dependencies);

    expect(notConfigured.state).toBe("configuration-required");
    expect(unavailable.state).toBe("configuration-required");
    expect(Object.values(dependencies).every(check => check.mock.calls.length === 0)).toBe(true);
  });

  it("requires the application owner before an interactive connection test can run", async () => {
    process.env.OWNER_OPEN_ID = "actual-owner";
    const caller = appRouter.createCaller(callerContext("administrator-but-not-owner"));
    await expect(caller.externalServiceAdmin.testConnection({ serviceId: "livekit" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("keeps the browser configuration page free of credential inputs and direct environment access", () => {
    const page = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/ExternalServiceSettings.tsx"), "utf8");
    expect(page).toContain("External service settings");
    expect(page).toContain("Credential changes stay in managed secure settings");
    expect(page).toContain("Test connection");
    expect(page).toContain("never reveals credentials or creates payments, uploads, catalogue records");
    expect(page).not.toContain("type=\"password\"");
    expect(page).not.toContain("process.env");
    expect(page).not.toContain("localStorage");
  });
});
