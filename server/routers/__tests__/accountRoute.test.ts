import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const appSource = readFileSync(resolve(import.meta.dirname, "../../../client/src/App.tsx"), "utf8");
const accountSource = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/Account.tsx"), "utf8");

describe("Account route", () => {
  it("uses authenticated session data and routes to dedicated account controls", () => {
    expect(appSource).toContain('path="/account"');
    expect(accountSource).toContain("useAuth({ redirectOnUnauthenticated: true })");
    expect(accountSource).toContain('href="/profile"');
    expect(accountSource).toContain('href="/settings"');
    expect(accountSource).toContain("await logout()");
  });
});
