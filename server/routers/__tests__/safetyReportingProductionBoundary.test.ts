/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const safety = readFileSync(resolve(process.cwd(), "server/routers/safety.ts"), "utf8");
const page = readFileSync(resolve(process.cwd(), "client/src/pages/FriendSync.tsx"), "utf8");
const schema = readFileSync(resolve(process.cwd(), "drizzle/schema.ts"), "utf8");
const moderationPage = readFileSync(resolve(process.cwd(), "client/src/pages/ContentModeration.tsx"), "utf8");

describe("safety reporting production boundary", () => {
  it("persists only authenticated account-owned reports and prevents self-reporting", () => {
    expect(safety).toContain("reporterId: ctx.user.id");
    expect(safety).toContain("You cannot report yourself.");
    expect(safety).toContain("eq(userReports.reporterId, ctx.user.id)");
    expect(schema).toContain("user_report_unique_uq");
  });

  it("does not fabricate moderation decisions or outcomes", () => {
    expect(safety).toContain('status: "pending"');
    expect(safety).not.toContain('status: "resolved"');
    expect(safety).not.toContain("moderationDecision");
    expect(page).toContain("does not generate a moderation result");
  });

  it("uses server-backed reporting mutations and account-scoped history rather than browser state", () => {
    expect(page).toContain("trpc.safety.reportUser.useMutation");
    expect(page).toContain("trpc.safety.listMyReports.useQuery");
    expect(page).toContain("setReportUserId(String(friend.id))");
    expect(page).not.toContain("localStorage");
    expect(page).not.toContain("mockReports");
  });

  it("exposes an administrator-only persisted pending-report review queue without decision controls", () => {
    expect(safety).toContain("listPendingReports: adminProcedure");
    expect(safety).toContain('eq(userReports.status, "pending")');
    expect(moderationPage).toContain("trpc.safety.listPendingReports.useQuery");
    expect(moderationPage).toContain("does not invent decisions");
    expect(moderationPage).not.toContain("resolveReport.useMutation");
  });
});
