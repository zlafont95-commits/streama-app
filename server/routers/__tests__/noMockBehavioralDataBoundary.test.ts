/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

function routerSources(directory: string): string[] {
  return readdirSync(directory).flatMap(entry => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return entry === "__tests__" ? [] : routerSources(path);
    return path.endsWith(".ts") ? [path] : [];
  });
}

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap(entry => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return entry === "__tests__" ? [] : sourceFiles(path);
    return path.endsWith(".ts") || path.endsWith(".tsx") ? [path] : [];
  });
}

const behavioralPattern = /Math\.random\(|Date\.now\(|Array\.from\(\{\s*length|localStorage|sessionStorage|setTimeout\([^,]+,\s*\d{3,}/;

const allowedBehavioralSources = new Set([
  "client/src/_core/hooks/useAuth.ts",
  "client/src/components/CompanionExperience.tsx",
  "client/src/components/DashboardLayout.tsx",
  "client/src/components/LoadingSkeleton.tsx",
  "client/src/components/TierProgressWidget.tsx",
  "client/src/components/ui/dialog.tsx",
  "client/src/components/ui/input.tsx",
  "client/src/components/ui/sidebar.tsx",
  "client/src/components/ui/slider.tsx",
  "client/src/components/ui/textarea.tsx",
  "client/src/contexts/ThemeContext.tsx",
  "client/src/hooks/useRecentlyVisited.ts",
  "client/src/hooks/useSwipeNavigation.ts",
  "client/src/lib/animations.ts",
  "client/src/pages/IPFSUpload.tsx",
  "client/src/pages/Notifications.tsx",
  "client/src/pages/Referrals.tsx",
  "client/src/pages/SocialFeed.tsx",
  "client/src/utils/offlineTestUtils.ts",
  "client/src/utils/performanceOptimizations.ts",
  "server/_core/imageGeneration.ts",
  "server/_core/map.ts",
  "server/agentWebhook.ts",
  "server/_core/sdk.ts",
  "server/routers/paymentAnalytics.ts",
  "server/routers/presence.ts",
  "server/routers/users.ts",
  "server/services/companionMultiplayerService.ts",
  "server/services/companionService.ts",
  "server/services/realtimeDataProvider.ts",
  "client/src/lib/offlineLibrary.ts",
  "server/routers/storili.ts",
  "server/services/audioNarration.ts",
  "server/services/elevenLabsIntegration.ts",
  "server/services/historicalVisualGeneration.ts",
  "server/services/literatureSearch.ts",
  "server/services/publicCatalogService.ts",
  "server/services/realtimeVisualGeneration.ts",
  "server/services/sceneExtraction.ts",
  "server/services/socialSharing.ts",
  "server/services/visualGeneration.test.ts",
  "server/services/visualGeneration.ts",
  "server/services/visualGenerationCache.ts",
  "server/storiliDb.ts",
]);

describe("no mock behavioral data boundary", () => {
  it("does not generate list-shaped records from active router source", () => {
    routerSources(resolve(root, "server/routers")).forEach(path => {
      const source = readFileSync(path, "utf8");
      expect(source, `${path} must not synthesize response rows`).not.toContain("Array.from({ length");
    });
  });

  it("keeps former browser-local generated data modules retired", () => {
    [
      "client/src/services/streakReminderService.ts",
      "client/src/services/pushNotificationService.ts",
      "client/src/contexts/WebSocketContext.tsx",
      "client/src/services/cacheService.ts",
      "client/src/data/pageContent.ts",
      "server/db/connectivityDb.ts",
    ].forEach(path => expect(existsSync(resolve(root, path)), `${path} must remain retired`).toBe(false));
  });

  it("keeps explicit unavailable routers free of generated identifiers and clock-derived records", () => {
    ["searchDiscoveryFeatures.ts", "socialMessagingFeatures.ts"].forEach(file => {
      const source = readFileSync(resolve(root, "server/routers", file), "utf8");
      expect(source).toContain("available: false");
      expect(source).not.toContain("Date.now");
      expect(source).not.toContain("Math.random");
    });
  });

  it("limits browser storage to authenticated transport and explicit user-owned UI preferences", () => {
    const allowedStorageSources = new Set([
      "client/src/_core/hooks/useAuth.ts",
      "client/src/components/CompanionExperience.tsx",
      "client/src/components/DashboardLayout.tsx",
      "client/src/contexts/ThemeContext.tsx",
      "client/src/hooks/useRecentlyVisited.ts",
      "client/src/lib/offlineLibrary.ts",
    ]);
    const storageSources = sourceFiles(resolve(root, "client/src"))
      .filter(path => /localStorage|sessionStorage/.test(readFileSync(path, "utf8")))
      .map(path => relative(root, path));
    expect(storageSources.sort()).toEqual([...allowedStorageSources].sort());
  });

  it("documents every remaining behavioral exception as non-fabricated state", () => {
    const record = readFileSync(resolve(root, "NO_MOCK_BEHAVIORAL_EXCEPTIONS.md"), "utf8");
    ["Presentation-only movement", "User-owned appearance", "Cache TTL", "Prohibited Patterns"].forEach(phrase => expect(record).toContain(phrase));
  });

  it("permits behavioral primitives only in the exact audited source paths", () => {
    const auditedRoots = ["client/src", "server", "shared", "drizzle"];
    const sources = auditedRoots.flatMap(directory => sourceFiles(resolve(root, directory)))
      .filter(path => behavioralPattern.test(readFileSync(path, "utf8")))
      .map(path => relative(root, path));
    expect(new Set(sources)).toEqual(allowedBehavioralSources);
  });

  it("keeps CSS-only companion roaming, layout placeholders, and offline utilities out of business-data routers", () => {
    const companion = readFileSync(resolve(root, "client/src/components/CompanionExperience.tsx"), "utf8");
    const skeleton = readFileSync(resolve(root, "client/src/components/LoadingSkeleton.tsx"), "utf8");
    const offlineUtility = readFileSync(resolve(root, "client/src/utils/offlineTestUtils.ts"), "utf8");
    expect(companion).toContain("const roaming =");
    expect(companion).toContain("!compactViewport");
    expect(companion).toContain("streama-companion-roam");
    expect(companion).not.toContain("Math.random()");
    expect(companion).not.toContain("setInterval");
    expect(companion).not.toContain("mockCompanion");
    expect(skeleton).not.toContain("trpc.");
    expect(offlineUtility).not.toContain("localStorage");
    expect(offlineUtility).not.toContain("mockData");
  });
});
