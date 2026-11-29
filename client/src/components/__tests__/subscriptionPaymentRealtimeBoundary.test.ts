/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const subscription = readFileSync(resolve(root, "client/src/pages/Subscription.tsx"), "utf8");
const manager = readFileSync(resolve(root, "client/src/pages/SubscriptionManager.tsx"), "utf8");
const invites = readFileSync(resolve(root, "client/src/pages/VideoInvites.tsx"), "utf8");

describe("subscription private payment realtime boundary", () => {
  it("refreshes mounted subscription status readers from a private payment invalidation without provider payloads", () => {
    for (const source of [subscription, manager, invites]) {
      expect(source).toContain('useRealtimeSubscription({ channels: [], onUpdate:');
      expect(source).toContain('update.type !== "payment"');
      expect(source).toContain("utils.subscription.getStatus.invalidate()");
    }
  });
});
