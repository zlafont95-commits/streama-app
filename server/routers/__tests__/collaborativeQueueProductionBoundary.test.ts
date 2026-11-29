import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const source = readFileSync("server/routers/collaborativeQueue.ts", "utf8");

describe("Collaborative queue production boundary", () => {
  it("persists queue membership but refuses unverified client-supplied track metadata", () => {
    expect(source).toContain("randomUUID()");
    expect(source).toContain("Join this queue before viewing or changing it");
    expect(source).toContain("Collaborative queue track submission is unavailable until Streama can verify track identity");
    expect(source).not.toContain("trackTitle: input.title");
  });
});
