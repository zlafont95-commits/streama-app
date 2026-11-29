import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "..");
const read = (relative: string) => fs.readFileSync(path.join(root, relative), "utf8");

describe("legal acceptance gate", () => {
  it("keeps acknowledgement separate from the companion and requires explicit terms and privacy controls", () => {
    const gate = read("components/LegalAcceptanceGate.tsx");
    const runtime = read("components/AppRuntime.tsx");
    expect(gate).toContain("I have read and agree to the");
    expect(gate).toContain("I have read the");
    expect(gate).toContain("acceptTerms: true, acceptPrivacy: true");
    expect(gate).toContain("requiresMaterialUpdateAcceptance");
    expect(gate).toContain("Review the updated Streama terms.");
    expect(runtime).toContain("LegalAcceptanceGate");
    expect(runtime).toContain("CompanionExperience");
  });
});
