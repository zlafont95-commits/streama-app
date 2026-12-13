/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * This Streama source code may not be copied, distributed, modified, or used
 * without Zachary Lafontaine's prior written permission and a signed license.
 */

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getVisibleFeatureSections } from "@/lib/featureNavigation";

const dashboard = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/CompanionDashboard.tsx"), "utf8");
const navigation = getVisibleFeatureSections().flatMap(section => section.items);
const appRuntime = readFileSync(resolve(import.meta.dirname, "../../../client/src/components/AppRuntime.tsx"), "utf8");
const app = readFileSync(resolve(import.meta.dirname, "../../../client/src/App.tsx"), "utf8");

describe("AI companion discoverability", () => {
  it("keeps a primary sidebar entry and authenticated route for the companion dashboard", () => {
    expect(navigation).toContainEqual(expect.objectContaining({ label: "My Companion", route: "/companion" }));
    expect(app).toContain('path="/companion" component={CompanionDashboard}');
  });

  it("provides a visible first-pet setup path when a user deferred the roaming overlay", () => {
    expect(dashboard).toContain("Choose your AI companion.");
    expect(dashboard).toContain("trpc.companion.select.useMutation");
    expect(dashboard).toContain("Choose ${displayName");
    expect(dashboard).toContain("Your companion will appear here and in the optional roaming overlay");
    expect(dashboard).not.toContain("Open the companion button at the bottom of any Streama page");
  });

  it("keeps the overlay lazily mounted without blocking the main app shell", () => {
    expect(appRuntime).toContain('lazy(() => import("./CompanionExperience"))');
    expect(appRuntime).not.toContain('lazy(() => import("./StreamaAssistant"))');
    expect(appRuntime).toContain('lazy(() => import("./LegalAcceptanceGate"))');
    expect(appRuntime).toContain("<Suspense fallback={null}><CompanionExperience /><LegalAcceptanceGate /></Suspense>");
  });
});
