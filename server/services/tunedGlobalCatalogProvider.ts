/**
 * Tuned Global remains deliberately disabled until Streama has a written
 * commercial rights scope and receives production server-side credentials.
 * No browser code imports this module and no media is manufactured here.
 */
import { CatalogProvider, UnconfiguredCatalogProvider } from "./catalogProvider";

export type TunedGlobalConfiguration = {
  apiBaseUrl: string | null;
  clientIdConfigured: boolean;
  clientSecretConfigured: boolean;
  enabled: false;
  reason: string;
};

export function getTunedGlobalConfiguration(): TunedGlobalConfiguration {
  const apiBaseUrl = process.env.TUNED_GLOBAL_API_BASE_URL?.trim() || null;
  const clientIdConfigured = Boolean(process.env.TUNED_GLOBAL_CLIENT_ID?.trim());
  const clientSecretConfigured = Boolean(process.env.TUNED_GLOBAL_CLIENT_SECRET?.trim());
  return {
    apiBaseUrl,
    clientIdConfigured,
    clientSecretConfigured,
    enabled: false,
    reason: "Tuned Global is disabled until Streama has written licensing approval and a server-side integration review.",
  };
}

export function getTunedGlobalCatalogProvider(): CatalogProvider {
  return new UnconfiguredCatalogProvider();
}
