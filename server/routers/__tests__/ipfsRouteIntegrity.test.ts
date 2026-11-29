/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * This Streama source code may not be copied, distributed, modified, or used
 * without Zachary Lafontaine's prior written permission and a signed license.
 */

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const router = readFileSync(resolve(import.meta.dirname, "../ipfs.ts"), "utf8");
const page = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/IPFSUpload.tsx"), "utf8");

describe("IPFS upload route integrity", () => {
  it("restricts direct project-level Pinata operations to administrators", () => {
    expect(router).toContain('import { adminProcedure, router } from "../_core/trpc"');
    expect(router).toContain("uploadFile: adminProcedure");
    expect(router).toContain("uploadJSON: adminProcedure");
    expect(router).toContain("getPinStatus: adminProcedure");
    expect(router).toContain("unpin: adminProcedure");
    expect(router).toContain("testConnection: adminProcedure.query");
    expect(page).toContain("Direct IPFS operations are administrator-only");
    expect(page).toContain('href="/creator-catalog"');
  });

  it("uses real provider confirmation and a clearly bounded local activity indicator", () => {
    expect(page).toContain("trpc.ipfs.uploadFile.useMutation");
    expect(page).toContain("Pinata confirmed the IPFS pin");
    expect(page).toContain("Local activity indicator — not a server-reported transfer percentage");
    expect(page).not.toContain("Simulate progress animation");
    expect(page).not.toContain("Math.random() * 15");
    expect(page).toContain("fileToBase64");
    expect(page).toContain("reader.readAsDataURL(file)");
  });

  it("keeps unavailable provider states, session-only results, and unpin semantics truthful", () => {
    expect(page).toContain("Pinata connection status unavailable");
    expect(page).toContain("Pinata unavailable");
    expect(page).toContain("Files uploaded during this session");
    expect(page).toContain("This on-screen list resets when the page reloads");
    expect(page).toContain("Other IPFS nodes may still retain the content");
    expect(page).toContain("removing Streama’s pin does not guarantee network-wide removal");
    expect(page).toContain("noopener,noreferrer");
  });
});
