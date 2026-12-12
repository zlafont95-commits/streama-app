import { describe, expect, it, vi } from "vitest";
import { getOrCreateCached, mapWithConcurrency, TtlLruCache, visualCacheKey } from "./visualGenerationCache";

describe("visual generation cache", () => {
  it("creates stable keys across palette order and casing", () => {
    const a = visualCacheKey({ bookId: 7, style: "Cinematic", palette: ["Blue", "Gold"] });
    const b = visualCacheKey({ palette: ["gold", "blue"], style: "cinematic", bookId: 7 });
    expect(a).toBe(b);
  });

  it("expires entries and evicts the least recently used item", () => {
    const cache = new TtlLruCache<string>(2, 100);
    cache.set("a", "A", 0);
    cache.set("b", "B", 0);
    expect(cache.get("a", 50)).toBe("A");
    cache.set("c", "C", 50);
    expect(cache.get("b", 50)).toBeUndefined();
    expect(cache.get("a", 50)).toBe("A");
    expect(cache.get("a", 101)).toBeUndefined();
  });

  it("deduplicates concurrent cache misses", async () => {
    const cache = new TtlLruCache<string>(10, 1000);
    const inFlight = new Map<string, Promise<string | undefined>>();
    const factory = vi.fn(async () => "generated");
    const [first, second] = await Promise.all([
      getOrCreateCached(cache, inFlight, "same", factory),
      getOrCreateCached(cache, inFlight, "same", factory),
    ]);
    expect(first).toBe("generated");
    expect(second).toBe("generated");
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it("keeps concurrent work at the configured limit and preserves order", async () => {
    let active = 0;
    let peak = 0;
    const result = await mapWithConcurrency([1, 2, 3, 4, 5], 2, async (value) => {
      active += 1;
      peak = Math.max(peak, active);
      await new Promise((resolve) => setTimeout(resolve, 2));
      active -= 1;
      return value * 2;
    });
    expect(peak).toBeLessThanOrEqual(2);
    expect(result).toEqual([2, 4, 6, 8, 10]);
  });
});
