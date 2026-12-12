/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

type Snapshot = {
  id: string;
  prevId: string;
  tables?: Record<string, { columns?: Record<string, { default?: unknown; notNull?: boolean; type?: string }> }>;
};
type Journal = {
  entries: Array<{ idx: number; tag: string }>;
};

const drizzleRoot = resolve(process.cwd(), "drizzle");

function readJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(resolve(drizzleRoot, relativePath), "utf8")) as T;
}

describe("Drizzle migration metadata", () => {
  it("maintains a single connected local snapshot lineage", () => {
    const snapshot0 = readJson<Snapshot>("meta/0000_snapshot.json");
    const snapshot1 = readJson<Snapshot>("meta/0001_snapshot.json");
    const snapshot2 = readJson<Snapshot>("meta/0002_snapshot.json");
    const snapshot3 = readJson<Snapshot>("meta/0003_snapshot.json");
    const snapshot4 = readJson<Snapshot>("meta/0004_snapshot.json");
    const snapshot5 = readJson<Snapshot>("meta/0005_snapshot.json");
    const snapshot6 = readJson<Snapshot>("meta/0006_snapshot.json");
    const snapshot7 = readJson<Snapshot>("meta/0007_snapshot.json");
    const snapshot8 = readJson<Snapshot>("meta/0008_snapshot.json");
    const snapshot9 = readJson<Snapshot>("meta/0009_snapshot.json");
    const snapshot10 = readJson<Snapshot>("meta/0010_snapshot.json");
    const snapshot11 = readJson<Snapshot>("meta/0011_snapshot.json");
    const snapshot12 = readJson<Snapshot>("meta/0012_snapshot.json");
    const snapshot13 = readJson<Snapshot>("meta/0013_snapshot.json");
    const snapshot14 = readJson<Snapshot>("meta/0014_snapshot.json");
    const snapshot15 = readJson<Snapshot>("meta/0015_snapshot.json");

    expect(snapshot1.prevId).toBe(snapshot0.id);
    expect(snapshot2.prevId).toBe(snapshot1.id);
    expect(snapshot3.prevId).toBe(snapshot2.id);
    expect(snapshot4.prevId).toBe(snapshot3.id);
    expect(snapshot5.prevId).toBe(snapshot4.id);
    expect(snapshot6.prevId).toBe(snapshot5.id);
    expect(snapshot7.prevId).toBe(snapshot6.id);
    expect(snapshot8.prevId).toBe(snapshot7.id);
    expect(snapshot9.prevId).toBe(snapshot8.id);
    expect(snapshot10.prevId).toBe(snapshot9.id);
    expect(snapshot11.prevId).toBe(snapshot10.id);
    expect(snapshot12.prevId).toBe(snapshot11.id);
    expect(snapshot13.prevId).toBe(snapshot12.id);
    expect(snapshot14.prevId).toBe(snapshot13.id);
    expect(snapshot15.prevId).toBe(snapshot14.id);
    expect(snapshot14.tables).toEqual(snapshot13.tables);
    expect(
      readdirSync(resolve(drizzleRoot, "meta"))
        .filter(name => name.endsWith("_snapshot.json"))
        .sort(),
    ).toEqual(["0000_snapshot.json", "0001_snapshot.json", "0002_snapshot.json", "0003_snapshot.json", "0004_snapshot.json", "0005_snapshot.json", "0006_snapshot.json", "0007_snapshot.json", "0008_snapshot.json", "0009_snapshot.json", "0010_snapshot.json", "0011_snapshot.json", "0012_snapshot.json", "0013_snapshot.json", "0014_snapshot.json", "0015_snapshot.json"]);
    expect(existsSync(resolve(drizzleRoot, "legacy-meta", "0004_snapshot.json"))).toBe(true);
  });

  it("registers the legacy roaming reset after the default change in the active db:push chain", () => {
    const snapshot13 = readJson<Snapshot>("meta/0013_snapshot.json");
    const snapshot14 = readJson<Snapshot>("meta/0014_snapshot.json");
    const journal = readJson<Journal>("meta/_journal.json");
    const drizzleMigration = readFileSync(resolve(drizzleRoot, "0013_companion_roaming_default_off.sql"), "utf8");
    const activeResetMigration = readFileSync(resolve(drizzleRoot, "0014_companion_roaming_legacy_opt_out.sql"), "utf8");
    const packageScripts = JSON.parse(readFileSync(resolve(process.cwd(), "package.json"), "utf8")).scripts as Record<string, string>;

    expect(snapshot13.tables?.user_companions?.columns?.roamingEnabled).toMatchObject({ default: false, notNull: true });
    expect(journal.entries[13]).toMatchObject({ idx: 13, tag: "0013_companion_roaming_default_off" });
    expect(journal.entries.map(entry => entry.idx)).toEqual(Array.from({ length: 16 }, (_, idx) => idx));
    expect(journal.entries.at(-2)).toMatchObject({ idx: 14, tag: "0014_companion_roaming_legacy_opt_out" });
    expect(journal.entries.at(-1)).toMatchObject({ idx: 15, tag: "0015_careless_saracen" });
    for (const entry of journal.entries) {
      expect(existsSync(resolve(drizzleRoot, `${entry.tag}.sql`))).toBe(true);
    }
    expect(drizzleMigration).toMatch(/ALTER TABLE `user_companions` MODIFY COLUMN `roamingEnabled` boolean NOT NULL DEFAULT false/i);
    expect(activeResetMigration).toMatch(/UPDATE `user_companions` SET `roamingEnabled` = FALSE;/i);
    expect(snapshot14.tables).toEqual(snapshot13.tables);
    expect(packageScripts["db:push"]).toBe("drizzle-kit generate && drizzle-kit migrate");
    expect(existsSync(resolve(drizzleRoot, "migrations/0039_companion_roaming_explicit_opt_in.sql"))).toBe(false);
  });

  it("captures the applied zero-default-points migration in the active baseline", () => {
    const snapshot2 = readJson<Snapshot>("meta/0002_snapshot.json");
    const points = snapshot2.tables?.users?.columns?.points;
    const migration0038 = readFileSync(
      resolve(drizzleRoot, "migrations/0038_remove_default_points_grant.sql"),
      "utf8",
    );

    expect(migration0038).toMatch(/ALTER TABLE `users` MODIFY COLUMN `points` int NOT NULL DEFAULT 0/i);
    expect(points).toMatchObject({ default: 0, notNull: true });
  });

  it("captures the verified additive avatar migration in the active schema snapshot", () => {
    const snapshot3 = readJson<Snapshot>("meta/0003_snapshot.json");
    const avatarMigration = readFileSync(resolve(drizzleRoot, "0003_broken_cassandra_nova.sql"), "utf8");
    const userColumns = snapshot3.tables?.users?.columns;

    expect(avatarMigration).toContain("ADD `avatarUrl` varchar(500)");
    expect(avatarMigration).toContain("ADD `avatarStorageKey` varchar(512)");
    expect(userColumns?.avatarUrl).toMatchObject({ type: "varchar(500)" });
    expect(userColumns?.avatarStorageKey).toMatchObject({ type: "varchar(512)" });
  });

  it("captures the verified additive profile cover migration in the active schema snapshot", () => {
    const snapshot4 = readJson<Snapshot>("meta/0004_snapshot.json");
    const coverMigration = readFileSync(resolve(drizzleRoot, "0004_greedy_chameleon.sql"), "utf8");
    const userColumns = snapshot4.tables?.users?.columns;

    expect(coverMigration).toContain("ADD `coverImageUrl` varchar(500)");
    expect(coverMigration).toContain("ADD `coverImageStorageKey` varchar(512)");
    expect(userColumns?.coverImageUrl).toMatchObject({ type: "varchar(500)" });
    expect(userColumns?.coverImageStorageKey).toMatchObject({ type: "varchar(512)" });
  });

  it("captures the verified additive user-blocking ownership migration in the active schema snapshot", () => {
    const snapshot5 = readJson<Snapshot>("meta/0005_snapshot.json");
    const blockingMigration = readFileSync(resolve(drizzleRoot, "0005_normal_kid_colt.sql"), "utf8");
    const friendshipColumns = snapshot5.tables?.user_friendships?.columns;

    expect(blockingMigration).toContain("ADD `blockedByUserId` int");
    expect(friendshipColumns?.blockedByUserId).toMatchObject({ type: "int", notNull: false });
  });

  it("captures the verified additive persisted user-report migration in the active schema snapshot", () => {
    const snapshot6 = readJson<Snapshot>("meta/0006_snapshot.json");
    const reportingMigration = readFileSync(resolve(drizzleRoot, "0006_fluffy_masque.sql"), "utf8");
    const reportColumns = snapshot6.tables?.user_reports?.columns;

    expect(reportingMigration).toContain("CREATE TABLE `user_reports`");
    expect(reportingMigration).toContain("`reporterId` int NOT NULL");
    expect(reportingMigration).toContain("`reportedUserId` int NOT NULL");
    expect(reportColumns?.reporterId).toMatchObject({ type: "int", notNull: true });
    expect(reportColumns?.reportedUserId).toMatchObject({ type: "int", notNull: true });
  });

  it("captures the reconciled persisted user-follow relationship constraint in the active schema snapshot", () => {
    const snapshot7 = readJson<Snapshot>("meta/0007_snapshot.json");
    const followMigration = readFileSync(resolve(drizzleRoot, "0007_solid_aaron_stack.sql"), "utf8");
    const followColumns = snapshot7.tables?.user_follows?.columns;

    expect(followMigration).toContain("ALTER TABLE `user_follows` ADD CONSTRAINT `user_follow_unique_uq` UNIQUE(`followerId`,`followingId`)");
    expect(followColumns?.followerId).toMatchObject({ type: "int", notNull: true });
    expect(followColumns?.followingId).toMatchObject({ type: "int", notNull: true });
  });

  it("captures the opt-in friends-only presence migration in the active schema snapshot", () => {
    const snapshot8 = readJson<Snapshot>("meta/0008_snapshot.json");
    const presenceMigration = readFileSync(resolve(drizzleRoot, "0008_brief_spencer_smythe.sql"), "utf8");
    const userColumns = snapshot8.tables?.users?.columns;

    expect(presenceMigration).toContain("ADD `presenceVisibility` enum('hidden','friends') DEFAULT 'hidden' NOT NULL");
    expect(presenceMigration).toContain("ADD `lastPresenceAt` timestamp");
    expect(userColumns?.presenceVisibility).toMatchObject({ type: "enum('hidden','friends')", notNull: true, default: "'hidden'" });
    expect(userColumns?.lastPresenceAt).toMatchObject({ type: "timestamp", notNull: false });
  });

  it("captures the authenticated persisted feed-comment migration in the active schema snapshot", () => {
    const snapshot9 = readJson<Snapshot>("meta/0009_snapshot.json");
    const commentMigration = readFileSync(resolve(drizzleRoot, "0009_purple_red_shift.sql"), "utf8");
    const commentColumns = snapshot9.tables?.feed_post_comments?.columns;

    expect(commentMigration).toContain("CREATE TABLE `feed_post_comments`");
    expect(commentMigration).toContain("CREATE INDEX `feed_comment_post_created_idx`");
    expect(commentMigration).toContain("CREATE INDEX `feed_comment_owner_idx`");
    expect(commentColumns?.postId).toMatchObject({ type: "int", notNull: true });
    expect(commentColumns?.userId).toMatchObject({ type: "int", notNull: true });
    expect(commentColumns?.body).toMatchObject({ type: "varchar(1000)", notNull: true });
  });

  it("captures the opt-in Streama Assistant profile and bounded feedback migration", () => {
    const snapshot10 = readJson<Snapshot>("meta/0010_snapshot.json");
    const assistantMigration = readFileSync(resolve(drizzleRoot, "0010_cheerful_selene.sql"), "utf8");

    expect(assistantMigration).toContain("CREATE TABLE `streama_assistant_profiles`");
    expect(assistantMigration).toContain("CREATE TABLE `streama_assistant_feedback`");
    expect(assistantMigration).toContain("assistant_feedback_owner_created_idx");
    expect(snapshot10.tables?.streama_assistant_profiles?.columns?.enabled).toMatchObject({ type: "boolean", notNull: true, default: false });
    expect(snapshot10.tables?.streama_assistant_feedback?.columns?.userId).toMatchObject({ type: "int", notNull: true });
  });

  it("ships no-op SQL files for each recorded historical baseline", () => {
    const journal = readJson<Journal>("meta/_journal.json");
    const entries = journal.entries;

    const historicalBaselines = entries.filter(entry => entry.idx <= 2);
    expect(historicalBaselines.map(entry => entry.idx)).toEqual([0, 1, 2]);
    expect(historicalBaselines.map(entry => entry.tag)).toEqual([
      "0000_mighty_expediter",
      "0001_eager_smasher",
      "0002_schema_baseline_reconciliation",
    ]);

    for (const entry of historicalBaselines) {
      const sql = readFileSync(resolve(drizzleRoot, `${entry.tag}.sql`), "utf8");
      expect(sql).toContain("Copyright © 2026 Zachary Lafontaine");
      expect(sql).not.toMatch(/\b(?:CREATE|ALTER|DROP)\s+(?:TABLE|INDEX|DATABASE)\b/i);
    }
  });
});
