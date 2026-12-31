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

import { FEATURE_NAVIGATION, FEATURE_ROUTE_ALIASES, getFavoriteFeatureItems, getVisibleFeatureSections } from "./featureNavigation";
import type { FeatureAccess } from "@shared/featureAccess";

export { FEATURE_ROUTE_ALIASES, isFeatureRouteActive } from "./featureNavigation";

/** Contextual routes retain their existing account, tab, or eligibility flow. */
export const FEATURE_CONTEXTUAL_ROUTES = {
  "/profile": { parent: "/account", source: "client/src/pages/Account.tsx", evidence: 'href="/profile"', reason: "Account-owned profile controls" },
  "/privacy": { parent: "/account", source: "client/src/pages/Account.tsx", evidence: 'href="/privacy"', reason: "Account privacy controls" },
  "/companion/collectible": { parent: "/memecards", source: "client/src/pages/PetMemeCards.tsx", evidence: 'href="/companion/collectible"', reason: "Persistent Collection link after authenticated card state loads; readiness remains private consent, not mint permission" },
  "/memecards/market": { parent: "/memecards", source: "client/src/pages/PetMemeCards.tsx", evidence: 'href: "/memecards/market"', reason: "Existing market tab; transfers remain unavailable" },
  "/memecards/trade": { parent: "/memecards", source: "client/src/pages/PetMemeCards.tsx", evidence: 'href: "/memecards/trade"', reason: "Existing trade tab; ownership transfer remains unavailable" },
  "/memecards/print": { parent: "/memecards", source: "client/src/pages/PetMemeCards.tsx", evidence: 'href: "/memecards/print"', reason: "Existing print tab; provider activation remains gated" },
} as const;

/** These are context-dependent endpoints, not standalone feature entry points. */
export const FEATURE_FLOW_ERROR_EXCLUSIONS = {
  "/login": "Authentication entry flow; sign-in is not a feature navigation destination",
  "/oauth/callback": "Requires provider callback context; connections are managed from /oauth-connections",
  "/payment/success": "Requires payment-result verification; must not imply an unverified payment succeeded",
  "/404": "Error-only not-found boundary, not a feature",
} as const;

export function getFeatureCatalogRoutes(access: FeatureAccess): string[] {
  return getVisibleFeatureSections(access).flatMap(section => section.items.map(item => item.route));
}

export function getFeatureSearchResults(access: FeatureAccess, query: string) {
  return getVisibleFeatureSections(access, query).flatMap(section => section.items);
}

export function getFeatureFavoriteItems(access: FeatureAccess, favoriteIds: ReadonlySet<string>) {
  return getFavoriteFeatureItems(access, favoriteIds);
}

export function classifyFeatureRoute(route: string) {
  if (Object.prototype.hasOwnProperty.call(FEATURE_ROUTE_ALIASES, route)) {
    return { kind: "alias" as const, route, target: FEATURE_ROUTE_ALIASES[route] };
  }
  if (Object.prototype.hasOwnProperty.call(FEATURE_CONTEXTUAL_ROUTES, route)) {
    return { kind: "contextual" as const, route, relationship: FEATURE_CONTEXTUAL_ROUTES[route as keyof typeof FEATURE_CONTEXTUAL_ROUTES] };
  }
  if (Object.prototype.hasOwnProperty.call(FEATURE_FLOW_ERROR_EXCLUSIONS, route)) {
    return { kind: "flow-error" as const, route, reason: FEATURE_FLOW_ERROR_EXCLUSIONS[route as keyof typeof FEATURE_FLOW_ERROR_EXCLUSIONS] };
  }
  if (FEATURE_NAVIGATION.some(section => section.items.some(item => item.route === route))) {
    return { kind: "catalog" as const, route };
  }
  return undefined;
}
