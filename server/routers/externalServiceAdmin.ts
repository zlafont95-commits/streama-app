/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * This router intentionally returns only safe provider configuration metadata.
 * API keys, bearer tokens, webhook signing secrets, client secrets, account
 * identifiers, service URLs, and other credential material never cross this API.
 */

import { z } from "zod";
import { ownerProcedure, router } from "../_core/trpc";
import { testPayPalConnection } from "../paypal";
import { testStripeConnection } from "../stripe";
import { testPinataConnection } from "../services/ipfsService";
import { testLiveKitConnection } from "../services/livekitService";

type ExternalServiceEnvironment = Record<string, string | undefined>;
export const externalServiceIds = ["livekit", "ipfs", "paypal", "stripe", "catalog", "monitoring"] as const;
export type ExternalServiceId = (typeof externalServiceIds)[number];

type ConnectionCheckState = "verified" | "configuration-required" | "unavailable" | "unable-to-verify";

export type ExternalServiceConnectionCheckResult = {
  serviceId: ExternalServiceId;
  state: ConnectionCheckState;
  checkedAt: Date;
  message: string;
};

type ExternalServiceConnectionCheckDependencies = {
  livekit: () => Promise<boolean>;
  ipfs: () => Promise<boolean>;
  paypal: () => Promise<boolean>;
  stripe: () => Promise<boolean>;
};

const defaultConnectionCheckDependencies: ExternalServiceConnectionCheckDependencies = {
  livekit: testLiveKitConnection,
  ipfs: testPinataConnection,
  paypal: testPayPalConnection,
  stripe: testStripeConnection,
};

function hasEveryValue(environment: ExternalServiceEnvironment, names: readonly string[]) {
  return names.every(name => Boolean(environment[name]?.trim()));
}

function serviceStatus(input: {
  id: ExternalServiceId;
  name: string;
  description: string;
  requiredSecretNames: readonly string[];
  secureSettingsPresent: boolean;
  activationGate: string;
  verificationStep: string;
  consoleUrl?: string;
}) {
  return {
    id: input.id,
    name: input.name,
    description: input.description,
    requiredSecretNames: input.requiredSecretNames,
    secureSettingsPresent: input.secureSettingsPresent,
    credentialStatus: input.secureSettingsPresent ? "secure-settings-present" : "configuration-required",
    activationGate: input.activationGate,
    verificationStep: input.verificationStep,
    consoleUrl: input.consoleUrl,
  } as const;
}

/**
 * Produces configuration-presence metadata for the owner control plane.
 * It deliberately exposes neither environment values nor a provider-authenticated
 * status; a configured value must still be verified through the approved launch
 * runbook before the related capability is enabled for customers.
 */
export function getExternalServiceConfigurationStatus(environment: ExternalServiceEnvironment = process.env) {
  const liveKitNames = ["LIVEKIT_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET"] as const;
  const pinataNames = ["PINATA_JWT"] as const;
  const paypalNames = ["PAYPAL_CLIENT_ID", "PAYPAL_CLIENT_SECRET", "PAYPAL_PLAN_FAMILY", "PAYPAL_PLAN_MONTHLY", "PAYPAL_PLAN_STUDENT", "PAYPAL_PLAN_YEARLY"] as const;
  const stripeNames = ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "VITE_STRIPE_PUBLISHABLE_KEY"] as const;

  return {
    checkedAt: new Date(),
    credentialManagement: {
      location: "Managed project settings → Secrets",
      rule: "Credentials are never displayed, accepted, stored, or changed from the Streama browser application.",
    },
    services: [
      serviceStatus({
        id: "livekit",
        name: "LiveKit private calls",
        description: "Private accepted-friend video calls with server-issued, room-scoped access tokens.",
        requiredSecretNames: liveKitNames,
        secureSettingsPresent: hasEveryValue(environment, liveKitNames),
        activationGate: "A permanent HTTPS deployment and recorded two-user invite, join, reconnect, permission, and call-end validation are required.",
        verificationStep: "Run the approved private-call validation against the permanent deployment; do not treat secret presence as provider authorization.",
        consoleUrl: "https://cloud.livekit.io/",
      }),
      serviceStatus({
        id: "ipfs",
        name: "Pinata / IPFS storage",
        description: "Administrator-controlled provider storage for approved provenance workflows.",
        requiredSecretNames: pinataNames,
        secureSettingsPresent: hasEveryValue(environment, pinataNames),
        activationGate: "Rights review, authenticated provider verification, retention controls, and the Pet MemeCard activation gates are required.",
        verificationStep: "Perform an authorized test from the server-side workflow and confirm the applicable rights and retention policy.",
        consoleUrl: "https://app.pinata.cloud/",
      }),
      serviceStatus({
        id: "paypal",
        name: "PayPal subscriptions",
        description: "Provider-owned approval and server-verified subscription fulfillment.",
        requiredSecretNames: paypalNames,
        secureSettingsPresent: hasEveryValue(environment, paypalNames),
        activationGate: "A permanent signed webhook registration and PAYPAL_WEBHOOK_ID are required before live fulfillment.",
        verificationStep: "Register the permanent callback, then complete a controlled subscription, cancellation, and refund validation.",
        consoleUrl: "https://www.paypal.com/businessmanage/",
      }),
      serviceStatus({
        id: "stripe",
        name: "Stripe payments",
        description: "Hosted checkout and webhook-verified payment lifecycle handling.",
        requiredSecretNames: stripeNames,
        secureSettingsPresent: hasEveryValue(environment, stripeNames),
        activationGate: "Owner account activation, a permanent signed webhook endpoint, and controlled checkout/refund validation are required.",
        verificationStep: "Verify the intended account and webhook signing path without copying payment credentials into this application.",
        consoleUrl: "https://dashboard.stripe.com/",
      }),
      serviceStatus({
        id: "catalog",
        name: "Commercial catalogue provider",
        description: "Commercial music, video, and podcast supply remains provider- and rights-gated.",
        requiredSecretNames: ["Provider-specific credentials after commercial approval"],
        secureSettingsPresent: false,
        activationGate: "Written territory, reporting, royalty, content-rights, and provider API terms are required before ingest or playback.",
        verificationStep: "Complete commercial provider onboarding and validate the approved server-side catalogue adapter before publishing content.",
      }),
      serviceStatus({
        id: "monitoring",
        name: "Production monitoring",
        description: "Operational error, uptime, and performance monitoring for the permanent deployment.",
        requiredSecretNames: ["Provider-specific DSN or server credential after provider approval"],
        secureSettingsPresent: false,
        activationGate: "Select a monitoring provider, configure privacy-safe telemetry, and verify alert ownership after the permanent host is live.",
        verificationStep: "Send a controlled non-sensitive test event and confirm that the responsible operator receives the alert.",
        consoleUrl: "https://sentry.io/",
      }),
    ],
  };
}

/**
 * Runs only owner-triggered, provider-specific read-only probes. The function
 * intentionally normalizes failures so raw provider errors, URLs, account IDs,
 * tokens, and credential fragments cannot cross the API boundary.
 */
export async function testExternalServiceConnection(
  serviceId: ExternalServiceId,
  environment: ExternalServiceEnvironment = process.env,
  dependencies: ExternalServiceConnectionCheckDependencies = defaultConnectionCheckDependencies,
): Promise<ExternalServiceConnectionCheckResult> {
  const service = getExternalServiceConfigurationStatus(environment).services.find(candidate => candidate.id === serviceId);
  if (!service) {
    return {
      serviceId,
      state: "unavailable",
      checkedAt: new Date(),
      message: "This service does not have an approved connection test.",
    };
  }

  if (!service.secureSettingsPresent) {
    return {
      serviceId,
      state: "configuration-required",
      checkedAt: new Date(),
      message: "Required secure settings are not present, so no provider request was made.",
    };
  }

  if (serviceId === "catalog" || serviceId === "monitoring") {
    return {
      serviceId,
      state: "unavailable",
      checkedAt: new Date(),
      message: "No side-effect-free provider check is approved for this service. Follow its activation gate instead.",
    };
  }

  const connected = await dependencies[serviceId]().catch(() => false);
  return {
    serviceId,
    state: connected ? "verified" : "unable-to-verify",
    checkedAt: new Date(),
    message: connected
      ? "Read-only provider authorization check completed. No provider record was created or changed."
      : "The read-only check could not verify this provider. Confirm secure settings and provider access; no provider record was created or changed.",
  };
}

/** Owner-only control plane. Connection checks are explicit mutations with no provider writes. */
export const externalServiceAdminRouter = router({
  getConfigurationStatus: ownerProcedure.query(() => getExternalServiceConfigurationStatus()),
  testConnection: ownerProcedure.input(z.object({ serviceId: z.enum(externalServiceIds) })).mutation(async ({ input }) => {
    return testExternalServiceConnection(input.serviceId);
  }),
});
