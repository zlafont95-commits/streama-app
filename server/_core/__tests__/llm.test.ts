import { afterEach, describe, expect, it, vi } from "vitest";

const mockState = vi.hoisted(() => ({
  fetch: vi.fn(),
}));

vi.mock("../env", () => ({
  ENV: {
    forgeApiKey: "test-server-key",
    forgeApiUrl: "https://forge.test",
  },
}));

import { invokeLLM } from "../llm";

describe("server-owned LLM helper", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("uses the live-catalog-compatible default and the GPT output budget field", async () => {
    mockState.fetch.mockResolvedValue(new Response(JSON.stringify({
      id: "test",
      created: 1,
      model: "gpt-5-mini",
      choices: [{ index: 0, message: { role: "assistant", content: "Ready" }, finish_reason: "stop" }],
    }), { status: 200 }));
    vi.stubGlobal("fetch", mockState.fetch);

    await invokeLLM({ maxTokens: 140, messages: [{ role: "user", content: "Guide me" }] });

    const payload = JSON.parse(String(mockState.fetch.mock.calls[0][1]?.body));
    expect(payload.model).toBe("gpt-5-mini");
    expect(payload.max_completion_tokens).toBe(140);
    expect(payload).not.toHaveProperty("thinking");
  });

  it("preserves a selected non-GPT model and its compatible output budget field", async () => {
    mockState.fetch.mockResolvedValue(new Response(JSON.stringify({
      id: "test",
      created: 1,
      model: "gemini-3-flash-preview",
      choices: [{ index: 0, message: { role: "assistant", content: "Ready" }, finish_reason: "stop" }],
    }), { status: 200 }));
    vi.stubGlobal("fetch", mockState.fetch);

    await invokeLLM({ model: "gemini-3-flash-preview", maxTokens: 120, messages: [{ role: "user", content: "Guide me" }] });

    const payload = JSON.parse(String(mockState.fetch.mock.calls[0][1]?.body));
    expect(payload.model).toBe("gemini-3-flash-preview");
    expect(payload.max_tokens).toBe(120);
    expect(payload).not.toHaveProperty("max_completion_tokens");
  });
});
