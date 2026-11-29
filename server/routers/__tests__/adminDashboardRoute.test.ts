import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const routerSource = readFileSync(resolve(root, "server/routers/adminAnalytics.ts"), "utf8");
const pageSource = readFileSync(resolve(root, "client/src/pages/AdminDashboard.tsx"), "utf8");
const appSource = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");

describe("admin dashboard route", () => {
  it("protects server metrics with the administrator procedure", () => {
    expect(routerSource).toContain("adminProcedure");
    expect(routerSource).not.toContain("protectedProcedure");
  });

  it("gates the client query and registers an administrator route", () => {
    expect(pageSource).toContain('user?.role === "admin"');
    expect(pageSource).toContain("enabled: isAuthenticated && isAdmin");
    expect(appSource).toContain('path="/admin" component={AdminDashboard}');
  });
});
