import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  applySidecarVideoLeaseMigrationFallback,
  RequiredStartupMigrationError,
} from "./startupMigrationFallback";

const migration = readFileSync(
  new URL("../../drizzle/migrations/0040_sidecar_video_reservation_leases.sql", import.meta.url),
  "utf8",
);

describe("startup migration fallback for Sidecar video leases", () => {
  it("executes the existing-row expiry backfill before requiring NOT NULL", async () => {
    const executed: string[] = [];
    const startedAt = new Date("2026-12-30T12:00:00.000Z");
    const existingRows = [{ startedAt, expiresAt: null as Date | null }];

    await applySidecarVideoLeaseMigrationFallback(migration, async statement => {
      executed.push(statement);
      if (/^UPDATE\s+"sidecar_video_generation_jobs"/i.test(statement)) {
        expect(statement).toMatch(/SET\s+"expires_at"\s*=\s*"started_at"\s*\+\s*interval\s+'4 minutes'/i);
        for (const row of existingRows) {
          if (row.expiresAt === null) row.expiresAt = new Date(row.startedAt.getTime() + 4 * 60 * 1000);
        }
      }
      if (/ALTER COLUMN\s+"expires_at"\s+SET NOT NULL/i.test(statement)) {
        expect(existingRows.every(row => row.expiresAt !== null)).toBe(true);
      }
    });

    const backfillIndex = executed.findIndex(statement => /^UPDATE\s+"sidecar_video_generation_jobs"/i.test(statement));
    const notNullIndex = executed.findIndex(statement => /ALTER COLUMN\s+"expires_at"\s+SET NOT NULL/i.test(statement));
    expect(executed[0]).toMatch(/ADD COLUMN IF NOT EXISTS "expires_at"/i);
    expect(backfillIndex).toBeGreaterThan(0);
    expect(executed[backfillIndex]).toMatch(/WHERE "expires_at" IS NULL/i);
    expect(notNullIndex).toBeGreaterThan(backfillIndex);
    expect(existingRows[0].expiresAt).toEqual(new Date("2026-12-30T12:04:00.000Z"));
  });

  it("stops rather than swallowing a failed backfill and attempting NOT NULL", async () => {
    const executed: string[] = [];

    await expect(applySidecarVideoLeaseMigrationFallback(migration, async statement => {
      executed.push(statement);
      if (/^UPDATE\s/i.test(statement)) throw new Error("backfill rejected");
    })).rejects.toBeInstanceOf(RequiredStartupMigrationError);

    expect(executed.some(statement => /^UPDATE\s/i.test(statement))).toBe(true);
    expect(executed.some(statement => /SET NOT NULL/i.test(statement))).toBe(false);
  });

  it("rejects a migration missing the safe backfill sequence", async () => {
    await expect(applySidecarVideoLeaseMigrationFallback(
      'ALTER TABLE "sidecar_video_generation_jobs" ADD COLUMN IF NOT EXISTS "expires_at" timestamptz;\n--> statement-breakpoint\nALTER TABLE "sidecar_video_generation_jobs" ALTER COLUMN "expires_at" SET NOT NULL;',
      async () => undefined,
    )).rejects.toBeInstanceOf(RequiredStartupMigrationError);
  });
});
