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

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FeatureAccess } from "@shared/featureAccess";

const state = vi.hoisted(() => ({ path: "/", loading: false, user: null as null | { navigationAccess?: { admin: boolean; owner: boolean } }, mounts: 0 }));
vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => ({ user: state.user, loading: state.loading }) }));
vi.mock("@/contexts/NavigationContext", () => ({ useNavigation: () => ({ currentPath: state.path }) }));
import FeatureRouteAccessGate from "../FeatureRouteAccessGate";

function ProtectedPage() {
  state.mounts += 1;
  return React.createElement("div", null, "Privileged page content");
}
function render() {
  return renderToStaticMarkup(React.createElement(FeatureRouteAccessGate, null, React.createElement(ProtectedPage)));
}
function access(value: FeatureAccess) { state.user = { navigationAccess: value }; }
beforeEach(() => { state.path = "/admin/users"; state.loading = false; state.user = null; state.mounts = 0; });

describe("privileged route access gate", () => {
  it.each(["/admin", "/admin/users", "/ADMIN/", "/payment-analytics/", "/ipfs-upload", "/admin/external-services"])("never mounts unauthorized children at %s", path => {
    state.path = path;
    expect(render()).toContain("Access unavailable");
    expect(state.mounts).toBe(0);
  });
  it("waits for the server capability instead of mounting while auth loads", () => {
    state.loading = true;
    access({ admin: true, owner: true });
    expect(render()).toContain("Checking feature access");
    expect(state.mounts).toBe(0);
  });
  it("does not treat an admin as an owner", () => {
    state.path = "/admin/external-services";
    access({ admin: true, owner: false });
    expect(render()).not.toContain("Privileged page content");
    expect(state.mounts).toBe(0);
  });
  it("allows an owner-only account only into its owner route", () => {
    access({ admin: false, owner: true });
    expect(render()).toContain("Access unavailable");
    state.path = "/admin/external-services";
    expect(render()).toContain("Privileged page content");
    expect(state.mounts).toBe(1);
  });
  it("allows an authorized admin page and keeps ordinary pages independent of auth loading", () => {
    access({ admin: true, owner: false });
    expect(render()).toContain("Privileged page content");
    state.path = "/discover";
    state.user = null;
    state.loading = true;
    expect(render()).toContain("Privileged page content");
    expect(state.mounts).toBe(2);
  });
  it("fails closed when an old or incomplete auth response has no capabilities", () => {
    state.user = {};
    expect(render()).toContain("Access unavailable");
    expect(state.mounts).toBe(0);
  });
});
