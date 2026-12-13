import { describe, expect, it } from "vitest";
import { isActiveNavPath } from "./navigationUtils";

describe("isActiveNavPath", () => {
  it("only marks the home route active at the root", () => {
    expect(isActiveNavPath("/", "/")).toBe(true);
    expect(isActiveNavPath("/search", "/")).toBe(false);
  });

  it("keeps nested book routes active for their section", () => {
    expect(isActiveNavPath("/book/12", "/book")).toBe(true);
    expect(isActiveNavPath("/bookmarks", "/book")).toBe(false);
  });
});
