import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const router = readFileSync(resolve(root, "server/routers/adminAnalytics.ts"), "utf8");
const page = readFileSync(resolve(root, "client/src/pages/UserManagement.tsx"), "utf8");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");

describe("User Management route", () => {
  it("keeps account inventory administrator-only and display-safe", () => {
    expect(router).toContain("listUsers: adminProcedure");
    expect(router).not.toContain("email: users.email");
    expect(page).toContain("adminAnalytics.listUsers.useQuery");
    expect(page).toContain("Email addresses, tokens, and private activity are not included");
    expect(app).toContain('path="/admin/users" component={UserManagement}');
  });
});
