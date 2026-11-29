import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("creator catalog review route", () => {
  it("uses protected creator catalog procedures and does not expose storage keys", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "client/src/pages/CreatorCatalogReview.tsx"), "utf8");
    expect(source).toContain("creatorCatalog.pending.useQuery");
    expect(source).toContain("creatorCatalog.decide.useMutation");
    expect(source).not.toContain("storageKey");
  });
});
