import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/ListeningHistory.tsx"), "utf8");

describe("Listening History truthful state", () => {
  it("uses the persisted history contract and clear mutation without fake replay, removal, or artwork", () => {
    expect(source).toContain("historyQuery.data?.history ?? []");
    expect(source).toContain("trpc.history.clear.useMutation");
    expect(source).toContain("Artwork unavailable");
    expect(source).not.toContain("via.placeholder.com");
    expect(source).not.toContain("Now playing:");
    expect(source).not.toContain("Removed from history:");
  });
});
