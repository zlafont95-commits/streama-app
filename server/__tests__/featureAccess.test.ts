/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama), a proprietary music streaming
 * platform. Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License and usage terms:
 * - Use is limited to an authorized Streama build, deployment, validation, or
 *   internal review workflow.
 * - No copying, redistribution, sublicensing, resale, or derivative use is
 *   permitted without prior written permission from Zachary Lafontaine.
 * - This source does not authorize external provider, payment, NFT, wallet,
 *   marketplace, deployment, or gameplay-outcome activation beyond its own
 *   explicitly fail-closed contracts.
 *
 * Licensing inquiries: zlafont95@gmail.com
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  ADMIN_FEATURE_ROUTES,
  canAccessFeatureRoute,
  NO_FEATURE_ACCESS,
  OWNER_FEATURE_ROUTES,
} from "@shared/featureAccess";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";

const originalOwnerOpenId = process.env.OWNER_OPEN_ID;

function callerContext(user: TrpcContext["user"]): TrpcContext {
  return {
    user,
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function user(role: "admin" | "user", openId: string) {
  return {
    id: 1,
    openId,
    name: "Feature access test user",
    email: null,
    loginMethod: "test",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  } as const;
}

afterEach(() => {
  if (originalOwnerOpenId === undefined) delete process.env.OWNER_OPEN_ID;
  else process.env.OWNER_OPEN_ID = originalOwnerOpenId;
});

describe("feature access policy", () => {
  it("defines the complete administrator and owner route sets", () => {
    expect(ADMIN_FEATURE_ROUTES).toEqual([
      "/admin",
      "/admin/licenses",
      "/admin/users",
      "/admin/system",
      "/admin/audit-logs",
      "/admin/moderation",
      "/admin/creator-catalog",
      "/payment-analytics",
      "/ipfs-upload",
    ]);
    expect(OWNER_FEATURE_ROUTES).toEqual(["/admin/external-services"]);
  });

  it("keeps administrator and owner access independent", () => {
    expect(canAccessFeatureRoute("/admin", { admin: true, owner: false })).toBe(
      true
    );
    expect(
      canAccessFeatureRoute("/admin/external-services", {
        admin: true,
        owner: false,
      })
    ).toBe(false);
    expect(canAccessFeatureRoute("/admin", { admin: false, owner: true })).toBe(
      false
    );
    expect(
      canAccessFeatureRoute("/admin/external-services", {
        admin: false,
        owner: true,
      })
    ).toBe(true);
    expect(canAccessFeatureRoute("/music", NO_FEATURE_ACCESS)).toBe(true);
  });

  it("normalizes restricted spellings and fails closed for future admin paths", () => {
    ["/ADMIN/", "/admin/users/?tab=all#top", "/payment-analytics/", "/ipfs-upload/", "/admin/future-page"].forEach(path => {
      expect(canAccessFeatureRoute(path, NO_FEATURE_ACCESS), path).toBe(false);
    });
    expect(canAccessFeatureRoute("/ADMIN/EXTERNAL-SERVICES/?view=status", { admin: true, owner: false })).toBe(false);
  });

  it("keeps the external-services child prefix owner-only after pathname normalization", () => {
    expect(canAccessFeatureRoute("/admin/external-services/child", { admin: true, owner: false })).toBe(false);
    expect(canAccessFeatureRoute("/ADMIN/EXTERNAL-SERVICES/child/?view=status#top", { admin: true, owner: false })).toBe(false);
    expect(canAccessFeatureRoute("/admin/external-services/child", { admin: false, owner: true })).toBe(true);
    expect(canAccessFeatureRoute("/admin/users", { admin: true, owner: false })).toBe(true);
    expect(canAccessFeatureRoute("/admin/users", { admin: false, owner: true })).toBe(false);
  });
});

describe("auth.me navigation access", () => {
  it("returns admin access only for the administrator role", async () => {
    process.env.OWNER_OPEN_ID = "owner-open-id";
    const result = await appRouter
      .createCaller(callerContext(user("admin", "admin-open-id")))
      .auth.me();
    expect(result?.navigationAccess).toEqual({ admin: true, owner: false });
    expect(result).not.toHaveProperty("ownerOpenId");
  });

  it("returns owner access only for the configured nonempty owner identifier", async () => {
    process.env.OWNER_OPEN_ID = "owner-open-id";
    const result = await appRouter
      .createCaller(callerContext(user("user", "owner-open-id")))
      .auth.me();
    expect(result?.navigationAccess).toEqual({ admin: false, owner: true });
    expect(result).not.toHaveProperty("ownerOpenId");
  });

  it("does not grant owner access from an administrator role", async () => {
    process.env.OWNER_OPEN_ID = "owner-open-id";
    const result = await appRouter
      .createCaller(callerContext(user("admin", "different-open-id")))
      .auth.me();
    expect(result?.navigationAccess).toEqual({ admin: true, owner: false });
  });

  it("preserves null for an unauthenticated auth.me response", async () => {
    const result = await appRouter.createCaller(callerContext(null)).auth.me();
    expect(result).toBeNull();
  });

  it.each([undefined, ""])("does not grant owner access when its identifier is unconfigured: %s", async ownerId => {
    if (ownerId === undefined) delete process.env.OWNER_OPEN_ID;
    else process.env.OWNER_OPEN_ID = ownerId;
    const result = await appRouter.createCaller(callerContext(user("user", ""))).auth.me();
    expect(result?.navigationAccess).toEqual({ admin: false, owner: false });
  });

  it("can return both capabilities only when both independent checks pass", async () => {
    process.env.OWNER_OPEN_ID = "owner-open-id";
    const result = await appRouter.createCaller(callerContext(user("admin", "owner-open-id"))).auth.me();
    expect(result?.navigationAccess).toEqual({ admin: true, owner: true });
  });
});
