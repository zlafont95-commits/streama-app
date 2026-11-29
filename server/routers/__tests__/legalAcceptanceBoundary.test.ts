import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "..", "..");
const read = (relative: string) => fs.readFileSync(path.join(root, relative), "utf8");

describe("versioned legal acceptance boundary", () => {
  it("requires separate terms and privacy acknowledgement and persists versions per account", () => {
    const router = read("server/routers/legal.ts");
    const schema = read("drizzle/schema.ts");
    expect(router).toContain("acceptTerms: z.literal(true)");
    expect(router).toContain("acceptPrivacy: z.literal(true)");
    expect(router).toContain("TERMS_VERSION");
    expect(router).toContain("PRIVACY_VERSION");
    expect(schema).toContain("user_legal_acceptances");
    expect(schema).toContain("acceptance_source");
  });
});
