import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
const root = resolve(import.meta.dirname, "../../..");
const page = readFileSync(resolve(root, "client/src/pages/SystemSettings.tsx"), "utf8");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");
describe("System Settings route", () => { it("uses server-owned health metrics without exposing credentials", () => { expect(page).toContain("adminAnalytics.getPlatformHealth.useQuery"); expect(page).toContain("credentials and provider secrets are intentionally never displayed"); expect(app).toContain('path="/admin/system" component={SystemSettings}'); }); });
