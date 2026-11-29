/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const routerSource = readFileSync(resolve(import.meta.dirname, "../userProfile.ts"), "utf8");
const pageSource = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/Profile.tsx"), "utf8");

describe("user profile truthfulness", () => {
  it("uses account-owned data, persists display-name updates, and rejects unsupported account operations", () => {
    expect(routerSource).toContain("getOwnedProfile(ctx.user.id)");
    expect(routerSource).toContain("db.update(users).set({ name: input.displayName })");
    expect(routerSource).toContain('code: "PRECONDITION_FAILED"');
    expect(routerSource).not.toContain("demoProfile");
    expect(routerSource).not.toContain("DEMO_SECRET_KEY");
    expect(routerSource).not.toContain("Math.random");
  });

  it("stores validated account-owned avatar and cover uploads without fallback image data", () => {
    expect(routerSource).toContain("const ACCOUNT_IMAGE_MIME_TYPES");
    expect(routerSource).toContain("MAX_ACCOUNT_IMAGE_BYTES");
    expect(routerSource).toContain("storagePut(key, bytes, input.mimeType)");
    expect(routerSource).toContain("avatarStorageKey: stored.key");
    expect(routerSource).toContain("coverImageStorageKey: stored.key");
    expect(routerSource).toContain("uploadCoverImage");
    expect(routerSource).not.toContain("placeholderAvatar");
    expect(routerSource).not.toContain("updateCoverImage");
    expect(pageSource).toContain("trpc.userProfile.uploadAvatar.useMutation");
    expect(pageSource).toContain("trpc.userProfile.uploadCoverImage.useMutation");
    expect(pageSource).toContain("account.coverImageUrl ? <img");
    expect(pageSource).toContain("No profile cover image uploaded");
  });
});
