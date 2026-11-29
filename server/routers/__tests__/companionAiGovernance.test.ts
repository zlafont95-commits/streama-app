import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("companion AI governance contract", () => {
  const governance = projectFile("COMPANION_AI_GOVERNANCE.md");
  const service = projectFile("server/services/companionService.ts");
  const overlay = projectFile("client/src/components/CompanionExperience.tsx");
  const companion = projectFile("shared/companion.ts");

  it("documents consent, prompt-data, retention, fallback, and model-change review boundaries", () => {
    expect(governance).toContain("optional, authenticated, user-owned experience");
    expect(governance).toContain("Prompt data");
    expect(governance).toContain("Retention");
    expect(governance).toContain("safe, non-personalized fallback");
    expect(governance).toContain("model provider change requires a new privacy and security review");
  });

  it("keeps the model server-owned, prompt-scoped, non-autonomous, and navigation-allowlisted", () => {
    expect(service).toContain('import { invokeLLM } from "../_core/llm"');
    expect(service).toContain('const COMPANION_MODEL = "gpt-5-mini"');
    expect(service).toContain("Never claim access to private data");
    expect(service).toContain("Never initiate an action");
    expect(companion).toContain("COMPANION_NAVIGATION_DESTINATIONS");
    expect(overlay).toContain("Only opens after you choose it.");
    expect(overlay).toContain("isSensitiveRoute");
    expect(overlay).not.toContain("invokeLLM");
  });
});
