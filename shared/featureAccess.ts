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

export type FeatureAccess = {
  admin: boolean;
  owner: boolean;
};

export const NO_FEATURE_ACCESS: FeatureAccess = {
  admin: false,
  owner: false,
};

export const ADMIN_FEATURE_ROUTES = [
  "/admin",
  "/admin/licenses",
  "/admin/users",
  "/admin/system",
  "/admin/audit-logs",
  "/admin/moderation",
  "/admin/creator-catalog",
  "/payment-analytics",
  "/ipfs-upload",
] as const;

export const OWNER_FEATURE_ROUTES = ["/admin/external-services"] as const;

function pathnameOnly(path: string): string {
  const queryStart = path.indexOf("?");
  const hashStart = path.indexOf("#");
  const end = Math.min(
    queryStart === -1 ? path.length : queryStart,
    hashStart === -1 ? path.length : hashStart
  );
  return path.slice(0, end).replace(/\/+$/, "").toLowerCase() || "/";
}

export function canAccessFeatureRoute(
  path: string,
  access: FeatureAccess
): boolean {
  const pathname = pathnameOnly(path);

  if ((OWNER_FEATURE_ROUTES as readonly string[]).some(
    route => pathname === route || pathname.startsWith(`${route}/`)
  )) {
    return access.owner === true;
  }
  if ((ADMIN_FEATURE_ROUTES as readonly string[]).includes(pathname) || pathname.startsWith("/admin/")) {
    return access.admin === true;
  }
  return true;
}
