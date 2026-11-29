/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const page = readFileSync(resolve(root, "client/src/pages/AuditLogs.tsx"), "utf8");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");

describe("Audit Logs route", () => {
  it("retains a truthful loading, authorization-failure, and provider-unavailable boundary", () => {
    expect(page).toContain("health.isLoading");
    expect(page).toContain("Loading administrator audit access");
    expect(page).toContain("Audit access unavailable");
    expect(page).toContain("does not reconstruct or invent audit events");
    expect(page).not.toContain("auditRecords");
    expect(app).toContain('path="/admin/audit-logs" component={AuditLogs}');
  });
});
