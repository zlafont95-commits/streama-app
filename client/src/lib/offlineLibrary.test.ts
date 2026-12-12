import { describe, expect, it } from "vitest";
import { offlineBookKey } from "./offlineLibrary";

describe("offline library", () => {
  it("creates stable per-book cache keys", () => {
    expect(offlineBookKey(42)).toBe("literature-storyteller:book:42");
  });
});
