/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../../..");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");

const lazyComponents = new Set(
  [...app.matchAll(/const\s+(\w+)\s*=\s*lazy\(/g)].map(([, component]) => component),
);
const lazyPageImports = [...app.matchAll(/lazy\(\(\)\s*=>\s*import\("@\/pages\/([^"\n]+)"\)/g)].map(([, page]) => page);
const explicitPaths = [...app.matchAll(/<Route\s+path="([^"]+)"\s+component=\{\w+\}\s*\/>/g)].map(([, path]) => path);
const pathRouteComponents = [...app.matchAll(/<Route\s+path="[^"]+"\s+component=\{(\w+)\}\s*\/>/g)]
  .map(([, component]) => component);

const userFacingSourceRoots = [resolve(root, "client/src/pages"), resolve(root, "client/src/components")];
const userFacingSourceFiles = userFacingSourceRoots.flatMap(directory =>
  readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isFile() && /\.(tsx|ts)$/.test(entry.name) && !entry.name.endsWith(".test.ts"))
    .map(entry => resolve(directory, entry.name)),
);
const literalInternalLinks = userFacingSourceFiles.flatMap(file => {
  const source = readFileSync(file, "utf8");
  return [...source.matchAll(/(?:href|to)=\s*["'](\/[^"']*)["']/g)].map(([, path]) => path.split("?")[0]);
});

describe("active route integrity", () => {
  it("keeps every explicit path route backed by a lazy-loaded page component", () => {
    expect(pathRouteComponents.length).toBeGreaterThan(70);
    expect(pathRouteComponents.every(component => lazyComponents.has(component))).toBe(true);
  });

  it("keeps the mounted feature surface lazy-loaded without bypassing the shared shell fallback", () => {
    expect(lazyComponents.size).toBeGreaterThan(70);
    expect(pathRouteComponents).toContain("CompanionDashboard");
    expect(pathRouteComponents).toContain("ExternalServiceSettings");
    expect(pathRouteComponents).toContain("CreatorCatalogSubmission");
    expect(app).toContain("<RouteLoadingFallback />");
  });

  it("keeps every lazy page import backed by a checked-in source module", () => {
    expect(lazyPageImports.length).toBe(lazyComponents.size);
    lazyPageImports.forEach(page => {
      const pagePath = resolve(root, "client/src/pages", `${page}.tsx`);
      expect(existsSync(pagePath), `${page}.tsx must exist`).toBe(true);
      expect(readFileSync(pagePath, "utf8"), `${page}.tsx must expose a default page component`).toContain("export default");
    });
  });

  it("keeps explicit route paths unique so feature pages cannot shadow one another", () => {
    expect(new Set(explicitPaths).size).toBe(explicitPaths.length);
  });

  it("keeps explicit route paths absolute and normalized for the shared shell", () => {
    expect(explicitPaths.every(path => path.startsWith("/") && !path.includes("//") && path.trim() === path)).toBe(true);
  });

  it("keeps literal internal page links on the active route registry", () => {
    const routePaths = new Set(explicitPaths);
    const brokenLinks = [...new Set(literalInternalLinks)].filter(path => !routePaths.has(path));
    expect(brokenLinks).toEqual([]);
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
