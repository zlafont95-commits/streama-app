/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { realtimeManager } from "./realtimeSubscriptions";

type SubscriptionStatus = "active" | "cancelled";

export function createSubscriptionStatusNotification({
  userId,
  status,
  source,
}: {
  userId: number;
  status: SubscriptionStatus;
  source: "verified_provider" | "provider_subscription_status";
}) {
  const activated = status === "active";
  return {
    userId,
    type: "system_alert" as const,
    title: activated ? "Subscription active" : "Subscription cancelled",
    message: activated
      ? "Your provider-verified Streama subscription is now active."
      : "Your Streama subscription cancellation was confirmed by the provider.",
    actionUrl: "/subscription",
    metadata: JSON.stringify({ source, status }),
  };
}

/** Sends only a mutation signal; notification details remain in the authenticated database query. */
export function emitSubscriptionStatusNotificationInvalidation(userId: number) {
  realtimeManager.sendToUser(String(userId), {
    type: "notification",
    action: "created",
    data: { source: "subscription_status" },
  });
}
