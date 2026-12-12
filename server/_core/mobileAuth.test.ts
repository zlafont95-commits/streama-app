import { describe, expect, it } from "vitest";
import { isAllowedMobileRedirectUri } from "./mobileAuth";

describe("mobile OAuth redirect validation", () => {
  it("accepts the Literature Storyteller deep-link scheme", () => {
    expect(isAllowedMobileRedirectUri("literaturestoryteller://oauth/callback")).toBe(true);
  });

  it("rejects web redirects and header-injection characters", () => {
    expect(isAllowedMobileRedirectUri("https://example.com/callback")).toBe(false);
    expect(isAllowedMobileRedirectUri("literaturestoryteller://oauth/callback\nLocation: https://example.com")).toBe(false);
  });
});
