import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { clearSearchCache, searchGutenberg } from "./literatureSearch";

vi.mock("axios", () => ({
  default: { get: vi.fn() },
}));

describe("literature search cache", () => {
  beforeEach(() => {
    clearSearchCache();
    vi.mocked(axios.get).mockReset();
  });

  it("reuses a cached result for normalized queries", async () => {
    vi.mocked(axios.get).mockResolvedValue({
      data: { results: [{ id: 1, title: "Frankenstein", authors: [{ name: "Mary Shelley" }], formats: {} }] },
    });

    const first = await searchGutenberg("  Frankenstein ", 5);
    const second = await searchGutenberg("frankenstein", 5);

    expect(first).toEqual(second);
    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  it("deduplicates concurrent requests for the same key", async () => {
    let resolveRequest: ((value: unknown) => void) | undefined;
    const pending = new Promise((resolve) => { resolveRequest = resolve; });
    vi.mocked(axios.get).mockReturnValue(pending as any);

    const firstRequest = searchGutenberg("  the odyssey ", 3);
    const secondRequest = searchGutenberg("the odyssey", 3);
    resolveRequest?.({ data: { results: [] } });

    await Promise.all([firstRequest, secondRequest]);
    expect(axios.get).toHaveBeenCalledTimes(1);
  });
});
