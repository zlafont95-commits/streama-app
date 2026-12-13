import { describe, expect, it } from "vitest";
import { buildPassageShareText } from "./passageSharing";

describe("passage sharing", () => {
  it("includes the title, position, and note in share text", () => {
    expect(buildPassageShareText("Jane Eyre", "The red room", 125)).toContain("Jane Eyre");
    expect(buildPassageShareText("Jane Eyre", "The red room", 125)).toContain("2m 5s");
    expect(buildPassageShareText("Jane Eyre", "The red room", 125)).toContain("The red room");
  });
});
