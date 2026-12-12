import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("companion roaming opt-in", () => {
  const schema = read("drizzle/schema.ts");
  const defaultMigration = read("drizzle/0013_companion_roaming_default_off.sql");
  const legacyOptOutMigration = read("drizzle/0014_companion_roaming_legacy_opt_out.sql");
  const service = read("server/services/companionService.ts");
  const router = read("server/routers/companion.ts");

  it("defaults new companions to roaming off in both schema and creation service", () => {
    expect(schema).toContain('roamingEnabled: boolean("roamingEnabled").default(false).notNull()');
    expect(service).toContain("roamingEnabled: false");
    expect(defaultMigration).toMatch(/ALTER TABLE `user_companions` MODIFY COLUMN `roamingEnabled` boolean NOT NULL DEFAULT false/i);
  });

  it("treats legacy default-on state as non-consent and resets only roamingEnabled", () => {
    expect(legacyOptOutMigration).toContain("Legacy roaming defaults did not prove explicit consent.");
    const updateStatements = legacyOptOutMigration.match(/UPDATE\s+`?user_companions`?[\s\S]*?;/gi) ?? [];
    expect(updateStatements.map(statement => statement.replace(/\s+/g, " ").trim())).toEqual([
      "UPDATE `user_companions` SET `roamingEnabled` = FALSE;",
    ]);
    expect(updateStatements.join(" ")).not.toMatch(/\b(?:petType|displayName|appearance|level|experience|affinity|mood)\b/i);
  });

  it("changes the persisted setting only through the authenticated owner mutation", () => {
    expect(router).toContain("setRoaming: protectedProcedure");
    expect(router).toContain("setCompanionRoaming(ctx.user.id, input.roamingEnabled)");
    expect(service).toContain(".set({ roamingEnabled }).where(eq(userCompanions.id, state.companion.id))");
  });
});
