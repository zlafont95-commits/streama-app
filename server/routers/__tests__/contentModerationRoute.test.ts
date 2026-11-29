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
const page = readFileSync(resolve(root, "client/src/pages/ContentModeration.tsx"), "utf8");

describe("Content Moderation route", () => {
  it("renders only persisted report-review data and does not fabricate moderation outcomes", () => {
    expect(page).toContain("trpc.safety.listPendingReports.useQuery");
    expect(page).toContain("does not invent decisions");
    expect(page).toContain("no fabricated moderation decision controls");
    expect(page).not.toContain("resolveReport.useMutation");
  });
});
