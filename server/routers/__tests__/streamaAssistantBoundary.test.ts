import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("project-wide Streama Assistant boundaries", () => {
  const schema = source("drizzle/schema.ts");
  const service = source("server/services/streamaAssistantService.ts");
  const router = source("server/routers/streamaAssistant.ts");
  const shared = source("shared/streamaAssistant.ts");
  const governance = source("STREAMA_AI_ASSISTANT_GOVERNANCE.md");

  it("persists only explicit account settings and bounded feedback, never raw assistant messages or replies", () => {
    expect(schema).toContain('mysqlTable("streama_assistant_profiles"');
    expect(schema).toContain('mysqlTable("streama_assistant_feedback"');
    expect(schema).not.toContain('assistant_message');
    expect(schema).not.toContain('assistant_response');
    expect(governance).toContain("Raw assistant messages and raw model responses are not saved as memory");
  });

  it("keeps model calls server-owned, requires enablement, scopes feedback by user, and restricts destinations", () => {
    expect(service).toContain('import { invokeLLM } from "../_core/llm"');
    expect(service).toContain('const ASSISTANT_MODEL = "gpt-5-mini"');
    expect(service).toContain("if (!state.enabled)");
    expect(service).toContain("eq(streamaAssistantFeedback.userId, userId)");
    expect(service).toContain("STREAMA_ASSISTANT_DESTINATIONS[routeCategory]");
    expect(service).toContain("Never make a purchase");
    expect(router).toContain("protectedProcedure");
    expect(router).toContain("clearMemory");
    expect(shared).toContain("STREAMA_ASSISTANT_DESTINATIONS");
  });

  it("keeps the project-wide assistant distinct from the pet companion system", () => {
    expect(governance).toContain("does not replace pets");
    expect(governance).toContain("must not manipulate pet affinity, levels, experience, or any pet skill");
    expect(service).not.toContain("recordCompanionInteraction");
  });
});
