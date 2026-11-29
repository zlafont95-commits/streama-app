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

const source = (path: string) => readFileSync(resolve(import.meta.dirname, `../../../client/src/${path}`), "utf8");
const app = source("App.tsx");
const sharedLanding = source("components/UseCaseLanding.tsx");
const watchParty = source("pages/WatchPartyLanding.tsx");
const socialStreaming = source("pages/SocialStreamingLanding.tsx");
const rewards = source("pages/RewardsLanding.tsx");

describe("Public use-case route integrity", () => {
  it("keeps every audited landing route registered in the active application router", () => {
    expect(app).toContain('path="/learn/watch-party" component={WatchPartyLanding}');
    expect(app).toContain('path="/learn/social-streaming" component={SocialStreamingLanding}');
    expect(app).toContain('path="/learn/streama-rewards" component={RewardsLanding}');
  });

  it("routes each public landing call-to-action only to implemented Streama destinations", () => {
    expect(watchParty).toContain("href: '/watch-party'");
    expect(watchParty).toContain("href: '/'");
    expect(socialStreaming).toContain("href: '/'");
    expect(socialStreaming).toContain("href: '/learn/watch-party'");
    expect(rewards).toContain("href: '/points-dashboard'");
    expect(rewards).toContain("href: '/referrals'");
    expect(app).toContain('path="/watch-party" component={WatchParty}');
    expect(app).toContain('path="/points-dashboard" component={PointsDashboard}');
    expect(app).toContain('path="/referrals" component={Referrals}');
  });

  it("keeps public claims bounded and avoids fabricated outcomes or placeholder content", () => {
    expect(rewards).toContain("No monetary value or earning outcome should be assumed");
    for (const page of [watchParty, socialStreaming, rewards]) {
      expect(page).toContain("UseCaseLanding");
      expect(page).not.toContain("via.placeholder.com");
      expect(page).not.toContain("mock data");
    }
  });

  it("provides an accessible shared layout with direct primary and secondary escape paths", () => {
    expect(sharedLanding).toContain("props.primaryCta.href");
    expect(sharedLanding).toContain("props.secondaryCta.href");
    expect(sharedLanding).toContain("meta[name=\"description\"]");
    expect(sharedLanding).toContain("FAQPage");
  });
});
