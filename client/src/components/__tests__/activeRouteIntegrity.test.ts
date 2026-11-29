/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../../..");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");

const lazyComponents = new Set(
  [...app.matchAll(/const\s+(\w+)\s*=\s*lazy\(/g)].map(([, component]) => component),
);
const pathRouteComponents = [...app.matchAll(/<Route\s+path="[^"]+"\s+component=\{(\w+)\}\s*\/>/g)]
  .map(([, component]) => component);

describe("active route integrity", () => {
  it("keeps every explicit path route backed by a lazy-loaded page component", () => {
    expect(pathRouteComponents.length).toBeGreaterThan(70);
    expect(pathRouteComponents.every(component => lazyComponents.has(component))).toBe(true);
  });

  it("provides a visible route loading state and a universal safe escape route", () => {
    expect(app).toContain('<Suspense fallback={<RouteLoadingFallback />}>');
    expect(app).toContain('path="/404" component={NotFound}');
    expect(app).toContain("<Route component={NotFound} />");
    expect(lazyComponents.has("NotFound")).toBe(true);
  });

  it("registers the reviewed authenticated social and administrative destinations", () => {
    expect(app).toContain('path="/friends" component={FriendSync}');
    expect(app).toContain('path="/notifications" component={Notifications}');
    expect(app).toContain('path="/admin/moderation" component={ContentModeration}');
    expect(app).toContain('path="/admin/creator-catalog" component={CreatorCatalogReview}');
  });
});
