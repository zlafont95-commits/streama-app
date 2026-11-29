import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/DeviceCasting.tsx"), "utf8");

describe("Device Casting truthful state", () => {
  it("does not fabricate nearby devices, provider sessions, artwork, or media actions", () => {
    expect(source).toContain('href="/casting"');
    expect(source).toContain("does not invent nearby devices");
    expect(source).not.toContain("via.placeholder.com");
    expect(source).not.toContain("toast.success");
    expect(source).not.toContain("ContentGrid");
  });
});
