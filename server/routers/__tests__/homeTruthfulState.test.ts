import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const home = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/Home.tsx"), "utf8");
const grid = readFileSync(resolve(import.meta.dirname, "../../../client/src/components/ContentGrid.tsx"), "utf8");

describe("Home truthful live-data state", () => {
  it("renders only live content, explicit empty states, and no simulated card controls", () => {
    expect(home).toContain("trpc.realtimeContent.getTracks.useQuery");
    expect(home).toContain("No published track catalog is available yet.");
    expect(home).toContain("There is no account activity to show yet.");
    expect(home).toContain("Your recent activity");
    expect(home).not.toContain("There is no shared community activity to show yet.");
    expect(home).not.toContain("via.placeholder.com");
    expect(home).not.toContain("toast.success");
    expect(home).not.toContain("onCardPlay=");
    expect(grid).toContain("...(onCardPlay ? { onPlay:");
  });
});
