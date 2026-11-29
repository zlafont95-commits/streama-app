import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("logout cookie boundary", () => {
  const router = readFileSync(resolve(process.cwd(), "server/routers.ts"), "utf8");

  it("clears the session using the existing security options without the deprecated maxAge override", () => {
    expect(router).toContain("getSessionCookieOptions(ctx.req)");
    expect(router).toContain("const clearCookieOptions = getSessionCookieOptions(ctx.req)");
    expect(router).toContain("ctx.res.clearCookie(COOKIE_NAME, clearCookieOptions)");
    expect(router).not.toContain("clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 })");
  });
});
