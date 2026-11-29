/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const source = fs.readFileSync(path.resolve(process.cwd(), "client/src/pages/CreatorCatalogSubmission.tsx"), "utf8");

describe("creator catalog submission route", () => {
  it("uses the protected ingestion mutation and avoids pre-approval public previews", () => {
    expect(source).toContain("creatorCatalog.uploadAndSubmit.useMutation");
    expect(source).toContain("max 25 MB");
    expect(source).toContain("remain private until approved");
    expect(source).not.toContain("<audio");
    expect(source).not.toContain("<video");
  });

  it("renders private query loading, error, and empty states without fabricating records", () => {
    expect(source).toContain("mine.isLoading");
    expect(source).toContain("mine.isError");
    expect(source).toContain("No unverified records are shown.");
    expect(source).toContain("You have not submitted any private catalog records yet.");
    expect(source).toContain("mine.data?.length");
  });
});
