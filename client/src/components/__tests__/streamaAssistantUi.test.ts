import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Streama Assistant interface", () => {
  const runtime = read("client/src/components/AppRuntime.tsx");
  const companion = read("client/src/components/CompanionExperience.tsx");

  it("mounts one unified assistant-and-pet surface instead of duplicate overlays", () => {
    expect(runtime).toContain('const CompanionExperience = lazy(() => import("./CompanionExperience"));');
    expect(runtime).not.toContain('const StreamaAssistant = lazy(() => import("./StreamaAssistant"));');
    expect(runtime).toContain("<CompanionExperience /><LegalAcceptanceGate />");
    expect(companion).toContain("Streama Assistant +");
    expect(companion).toContain("One conversation, two independent roles");
  });

  it("keeps assistant consent, learning, feedback, memory, fallback, and navigation boundaries inside the unified pet panel", () => {
    expect(companion).toContain("Enable Assistant for this conversation");
    expect(companion).toContain("Learning on");
    expect(companion).toContain("Disable Assistant");
    expect(companion).toContain("Clear memory");
    expect(companion).toContain("assistantFeedbackMutation");
    expect(companion).toContain("The live assistant model is unavailable");
    expect(companion).toContain("Only opens after you choose it.");
    expect(companion).toContain("isSensitiveRoute");
    expect(companion).toContain("assistantStateQuery");
    expect(companion).toContain("assistantAskMutation.mutate");
  });
});
