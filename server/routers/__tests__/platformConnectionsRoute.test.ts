import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/PlatformConnections.tsx"), "utf8");

describe("Platform Connections route", () => {
  it("uses authenticated display-safe connection records rather than a simulated media grid", () => {
    expect(source).toContain("trpc.externalIntegrations.getConnectedApps.useQuery");
    expect(source).toContain("No platforms are connected");
    expect(source).not.toContain("ContentGrid");
    expect(source).not.toContain("via.placeholder.com");
  });
});
