import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearSceneCache, extractScenes } from "./sceneExtraction";

const { invokeLLM } = vi.hoisted(() => ({ invokeLLM: vi.fn() }));
vi.mock("../_core/llm", () => ({ invokeLLM }));

describe("scene extraction cache", () => {
  beforeEach(() => {
    clearSceneCache();
    invokeLLM.mockReset();
    invokeLLM.mockResolvedValue({
      choices: [{ message: { content: JSON.stringify({ scenes: [{ timestamp: 0, duration: 8, prompt: "A moonlit road", narrative: "The road", emotionalTone: "mysterious", visualStyle: "cinematic" }] }) } }],
    });
  });

  it("reuses extracted scenes for the same book excerpt", async () => {
    const first = await extractScenes("A moonlit road", "The Odyssey", 1);
    const second = await extractScenes("A moonlit road", "The Odyssey", 1);

    expect(second).toEqual(first);
    expect(invokeLLM).toHaveBeenCalledTimes(1);
  });

  it("deduplicates concurrent scene requests", async () => {
    let resolveRequest: ((value: unknown) => void) | undefined;
    invokeLLM.mockReturnValue(new Promise((resolve) => { resolveRequest = resolve; }));
    const firstRequest = extractScenes("A ship at sea", "The Odyssey", 2);
    const secondRequest = extractScenes("A ship at sea", "The Odyssey", 2);
    resolveRequest?.({ choices: [{ message: { content: JSON.stringify({ scenes: [] }) } }] });

    await Promise.all([firstRequest, secondRequest]);
    expect(invokeLLM).toHaveBeenCalledTimes(1);
  });
});
