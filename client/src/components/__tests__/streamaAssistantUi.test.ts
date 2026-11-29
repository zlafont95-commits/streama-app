import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Streama Assistant interface", () => {
  const assistant = read("client/src/components/StreamaAssistant.tsx");
  const runtime = read("client/src/components/AppRuntime.tsx");
  const companion = read("client/src/components/CompanionExperience.tsx");

  it("mounts the separate assistant alongside, not instead of, the pet companion", () => {
    expect(runtime).toContain('const CompanionExperience = lazy(() => import("./CompanionExperience"));');
    expect(runtime).toContain('const StreamaAssistant = lazy(() => import("./StreamaAssistant"));');
    expect(runtime).toContain("<CompanionExperience /><StreamaAssistant />");
    expect(companion).toContain("Your Streama companion");
  });

  it("requires explicit enablement and provides learning, feedback, clear-memory, fallback, and confirmed-navigation controls", () => {
    expect(assistant).toContain("Enable Assistant");
    expect(assistant).toContain("Learning from feedback: On");
    expect(assistant).toContain("Disable assistant");
    expect(assistant).toContain("Assistant disabled for this account.");
    expect(assistant).toContain("Clear memory");
    expect(assistant).toContain("recordFeedback");
    expect(assistant).toContain("The live assistant model is unavailable");
    expect(assistant).toContain("This opens only after you choose it.");
    expect(assistant).toContain("isSensitiveRoute");
  });
});
