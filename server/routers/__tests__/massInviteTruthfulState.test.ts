import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/MassInvite.tsx"), "utf8");

describe("Mass Invite truthful state", () => {
  it("does not simulate bulk outreach, recipient discovery, or location targeting", () => {
    expect(source).toContain("Bulk outreach is not available");
    expect(source).toContain("No location-based discovery");
    expect(source).not.toContain("ContentGrid");
    expect(source).not.toContain("via.placeholder.com");
  });
});
