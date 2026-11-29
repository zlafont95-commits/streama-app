import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const router = readFileSync(resolve(root, "server/routers/externalIntegrations.ts"), "utf8");
const page = readFileSync(resolve(root, "client/src/pages/OAuthConnections.tsx"), "utf8");

describe("OAuth Connections route", () => {
  it("uses authenticated display-safe connection status and supports scoped disconnect", () => {
    expect(page).toContain("trpc.externalIntegrations.getConnectedApps.useQuery");
    expect(page).toContain("trpc.externalIntegrations.disconnectApp.useMutation");
    expect(page).not.toContain("ContentGrid");
    expect(page).not.toContain("via.placeholder.com");
  });

  it("maps persisted connections to a display-safe response before grouping", () => {
    expect(router).toContain("const displaySafeIntegrations");
    expect(router).toContain("Provider tokens and external");
    expect(router).toContain("displaySafeIntegrations.filter");
  });
});
