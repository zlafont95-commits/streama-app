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

import { useAuth } from "@/_core/hooks/useAuth";
import { useNavigation } from "@/contexts/NavigationContext";
import {
  canAccessFeatureRoute,
  NO_FEATURE_ACCESS,
} from "@shared/featureAccess";
import React, { type ReactNode } from "react";

export default function FeatureRouteAccessGate({
  children,
}: {
  children: ReactNode;
}) {
  const { currentPath } = useNavigation();
  const { user, loading } = useAuth();
  const access = user?.navigationAccess ?? NO_FEATURE_ACCESS;
  const isAllowed = canAccessFeatureRoute(currentPath, access);
  const isPrivilegedRoute = !canAccessFeatureRoute(
    currentPath,
    NO_FEATURE_ACCESS
  );

  if (!isPrivilegedRoute) return <>{children}</>;
  if (loading) {
    return (
      <main
        className="flex min-h-[60vh] items-center justify-center"
        aria-busy="true"
        aria-live="polite"
      >
        <p className="text-sm text-muted-foreground">
          Checking feature access…
        </p>
      </main>
    );
  }
  if (!isAllowed) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center p-6 text-center sm:p-10">
        <div className="border border-border/60 bg-card/40 p-7">
          <h1 className="text-xl font-semibold">Access unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You do not have access to this feature.
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
