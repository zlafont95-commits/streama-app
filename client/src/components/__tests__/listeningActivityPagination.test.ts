/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "client/src/pages/ListeningActivity.tsx"), "utf8");

describe("listening activity pagination production boundary", () => {
  it("uses server-backed history offset pagination with the existing shared component", () => {
    expect(page).toContain('import Pagination from "@/components/Pagination"');
    expect(page).toContain("const PAGE_SIZE = 25");
    expect(page).toContain("const [page, setPage] = useState(1)");
    expect(page).toContain("offset: (page - 1) * PAGE_SIZE");
    expect(page).toContain("<Pagination currentPage=");
  });

  it("keeps history scoped to the authenticated account and does not fabricate rows", () => {
    expect(page).toContain("trpc.history.getAll.useQuery");
    expect(page).toContain("private listening history");
    expect(page).toContain("No listening activity yet");
    expect(page).not.toContain("mockHistory");
    expect(page).not.toContain("sampleTracks");
  });
});
