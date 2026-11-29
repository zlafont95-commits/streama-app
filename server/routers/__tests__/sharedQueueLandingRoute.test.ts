import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/SharedMusicQueueLanding.tsx"), "utf8");

describe("Shared Music Queue landing route", () => {
  it("takes its primary call to action to the authenticated shared queue workflow", () => {
    expect(source).toContain("label: 'Open Shared Queue'");
    expect(source).toContain("href: '/music-queue'");
  });
});
