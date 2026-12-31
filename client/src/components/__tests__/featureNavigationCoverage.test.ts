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

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { FEATURE_CONTEXTUAL_ROUTES, FEATURE_FLOW_ERROR_EXCLUSIONS, FEATURE_ROUTE_ALIASES, classifyFeatureRoute, getFeatureCatalogRoutes, getFeatureFavoriteItems, getFeatureSearchResults } from "../../lib/featureRouteCoverage";
import { expandActiveFeatureSection, FEATURE_NAVIGATION, getVisibleFeatureSections, isFeatureRouteActive } from "../../lib/featureNavigation";
import { ADMIN_FEATURE_ROUTES, NO_FEATURE_ACCESS, OWNER_FEATURE_ROUTES, canAccessFeatureRoute, type FeatureAccess } from "@shared/featureAccess";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const app = read("client/src/App.tsx");
const shell = read("client/src/components/YouTubeLayout.tsx");
const routeComponents = new Map([...app.matchAll(/<Route\s+path="([^"]+)"\s+component=\{(\w+)\}/g)].map(([, route, component]) => [route, component]));
const pageImports = new Map([...app.matchAll(/const (\w+) = lazy\(\(\) => import\("@\/pages\/([^"]+)"\)\)/g)].map(([, component, page]) => [component, `client/src/pages/${page}.tsx`]));
const routes = [...routeComponents.keys()];
const routeSet = new Set(routes);
const items = FEATURE_NAVIGATION.flatMap(section => section.items);
const ordinary: FeatureAccess = { admin: false, owner: false };
const admin: FeatureAccess = { admin: true, owner: false };
const owner: FeatureAccess = { admin: false, owner: true };
const both: FeatureAccess = { admin: true, owner: true };
const excluded = new Set(Object.keys(FEATURE_FLOW_ERROR_EXCLUSIONS));
const restricted = new Set<string>([...ADMIN_FEATURE_ROUTES, ...OWNER_FEATURE_ROUTES]);

function reachableRoutes(access: FeatureAccess) {
  const reachable = new Set(getFeatureCatalogRoutes(access));
  let changed = true;
  while (changed) {
    changed = false;
    const edges = [
      ...Object.entries(FEATURE_CONTEXTUAL_ROUTES).map(([route, value]) => [route, value.parent]),
      ...Object.entries(FEATURE_ROUTE_ALIASES),
    ];
    edges.forEach(([route, parent]) => {
      if (reachable.has(parent) && canAccessFeatureRoute(route, access) && !reachable.has(route)) {
        reachable.add(route);
        changed = true;
      }
    });
  }
  return reachable;
}

describe("feature navigation route coverage", () => {
  it("classifies all 110 unique mounted App routes exactly once with no stale entries", () => {
    const groups = [items.map(item => item.route), Object.keys(FEATURE_CONTEXTUAL_ROUTES), Object.keys(FEATURE_ROUTE_ALIASES), [...excluded]];
    const classified = groups.flat();
    expect(routes).toHaveLength(110);
    expect(routeSet.size).toBe(routes.length);
    expect(classified).toHaveLength(new Set(classified).size);
    expect(new Set(classified)).toEqual(routeSet);
    routes.forEach(route => expect(classifyFeatureRoute(route), route).toBeDefined());
    expect(classifyFeatureRoute("/future-unlinked-feature")).toBeUndefined();
  });

  it.each([ordinary, admin, owner, both])("reaches every applicable feature for capability matrix %j", access => {
    const reachable = reachableRoutes(access);
    routes.forEach(route => {
      if (excluded.has(route) || !canAccessFeatureRoute(route, access)) expect(reachable.has(route), route).toBe(false);
      else expect(reachable.has(route), route).toBe(true);
    });
  });

  it("keeps the 84 ordinary, 9 admin and 1 owner-only direct destinations distinct", () => {
    const ordinaryRoutes = new Set(getFeatureCatalogRoutes(ordinary));
    expect(ordinaryRoutes.size).toBe(84);
    expect(getFeatureCatalogRoutes(both)).toHaveLength(94);
    expect(ADMIN_FEATURE_ROUTES).toHaveLength(9);
    expect(OWNER_FEATURE_ROUTES).toHaveLength(1);
    ADMIN_FEATURE_ROUTES.forEach(route => {
      expect(getFeatureCatalogRoutes(admin)).toContain(route);
      expect(getFeatureCatalogRoutes(owner)).not.toContain(route);
      expect(ordinaryRoutes.has(route)).toBe(false);
    });
    OWNER_FEATURE_ROUTES.forEach(route => {
      expect(getFeatureCatalogRoutes(owner)).toContain(route);
      expect(getFeatureCatalogRoutes(admin)).not.toContain(route);
      expect(ordinaryRoutes.has(route)).toBe(false);
    });
    routes.filter(route => route === "/admin" || route.startsWith("/admin/")).forEach(route => expect(restricted.has(route), route).toBe(true));
  });

  it.each([
    ["/admin/users", admin, "ADMINISTRATION"],
    ["/admin/external-services", owner, "OWNER CONTROLS"],
  ] as const)("auto-expands the visible section for active route %s", (path, access, category) => {
    const initial = new Set(["CORE", "CONTENT"]);
    const expanded = expandActiveFeatureSection(initial, getVisibleFeatureSections(access), path);
    expect(expanded.has(category)).toBe(true);
    expect(expanded.has("CORE")).toBe(true);
    expect(expanded.has("CONTENT")).toBe(true);
  });

  it("does not expose or auto-expand owner controls for an administrator-only account", () => {
    const expanded = expandActiveFeatureSection(new Set(["CORE"]), getVisibleFeatureSections(admin), "/admin/external-services");
    expect(expanded.has("OWNER CONTROLS")).toBe(false);
    expect(getVisibleFeatureSections(admin).map(section => section.category)).not.toContain("OWNER CONTROLS");
  });

  it("cannot resurrect hidden routes through search or saved favorites after losing a role", () => {
    const favorites = new Set(items.map(item => item.id));
    expect(getFeatureFavoriteItems(both, favorites)).toHaveLength(94);
    [NO_FEATURE_ACCESS, ordinary].forEach(access => {
      expect(getFeatureFavoriteItems(access, favorites).some(item => restricted.has(item.route))).toBe(false);
      ["", "admin", "owner", ...items.filter(item => restricted.has(item.route)).flatMap(item => [item.id, item.label, item.route])].forEach(query => {
        expect(getFeatureSearchResults(access, query).some(item => restricted.has(item.route)), query).toBe(false);
      });
    });
    expect(getFeatureFavoriteItems(admin, favorites).some(item => OWNER_FEATURE_ROUTES.includes(item.route as never))).toBe(false);
    expect(getFeatureFavoriteItems(owner, favorites).some(item => ADMIN_FEATURE_ROUTES.includes(item.route as never))).toBe(false);
  });

  it("keeps actual catalog destinations, ids, labels and groups real and unique", () => {
    [items.map(item => item.route), items.map(item => item.id), items.map(item => item.label), FEATURE_NAVIGATION.map(section => section.category)].forEach(values => expect(new Set(values).size).toBe(values.length));
    items.forEach(item => expect(routeSet.has(item.route), item.route).toBe(true));
    ["/explore", "/playlist-library", "/genre-explorer", "/mood-playlists", "/new-releases", "/trending"].forEach(route => expect(items.map(item => item.route)).toContain(route));
  });

  it("backs each contextual edge with its mounted parent page and actual navigation declaration", () => {
    expect(Object.keys(FEATURE_CONTEXTUAL_ROUTES)).toHaveLength(6);
    Object.entries(FEATURE_CONTEXTUAL_ROUTES).forEach(([route, edge]) => {
      expect(routeSet.has(route), route).toBe(true);
      expect(items.some(item => item.route === edge.parent), edge.parent).toBe(true);
      expect(pageImports.get(routeComponents.get(edge.parent)!)).toBe(edge.source);
      expect(read(edge.source), route).toContain(edge.evidence);
      expect(edge.reason.length).toBeGreaterThan(15);
    });
    expect(read("client/src/pages/PetMemeCards.tsx")).toMatch(/tabs\.map\([\s\S]*?href=\{\w+\.href\}/);
  });

  it("proves aliases are the same mounted page and retains canonical active/search navigation", () => {
    expect(Object.keys(FEATURE_ROUTE_ALIASES)).toHaveLength(6);
    Object.entries(FEATURE_ROUTE_ALIASES).forEach(([alias, target]) => {
      expect(routeComponents.get(alias), alias).toBe(routeComponents.get(target));
      expect(isFeatureRouteActive(target, alias)).toBe(true);
      expect(getFeatureSearchResults(ordinary, alias).map(item => item.route)).toContain(target);
    });
    expect(Object.keys(FEATURE_FLOW_ERROR_EXCLUSIONS)).toEqual(["/login", "/oauth/callback", "/payment/success", "/404"]);
    Object.values(FEATURE_FLOW_ERROR_EXCLUSIONS).forEach(reason => expect(reason.length).toBeGreaterThan(15));
  });

  it("uses the visibility-filtered pipeline in the real shell and preserves accessible mobile controls", () => {
    expect(shell).toContain("getVisibleFeatureSections(navigationAccess, sidebarSearchQuery)");
    expect(shell).toContain("getFavoriteFeatureItems(navigationAccess, favorites)");
    expect(shell).toContain("!authLoading && isAuthenticated");
    expect(shell).not.toContain("FEATURE_NAVIGATION.flatMap");
    ["aria-controls=\"streama-feature-navigation\"", "aria-expanded={sidebarOpen}", "featureMenuTrigger.current?.focus()", "aria-current={isActive ? 'page' : undefined}", "Pages retain their sign-in, eligibility and provider-approval requirements."].forEach(marker => expect(shell).toContain(marker));
  });
});
