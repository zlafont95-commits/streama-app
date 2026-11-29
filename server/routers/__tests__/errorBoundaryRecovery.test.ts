/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("client startup recovery", () => {
  const boundarySource = readFileSync(resolve(process.cwd(), "client/src/components/ErrorBoundary.tsx"), "utf8");

  it("keeps the recovery path independent of icon and utility modules", () => {
    expect(boundarySource).not.toContain('from "lucide-react"');
    expect(boundarySource).not.toContain('from "@/lib/utils"');
  });

  it("renders a clear reload affordance without exposing stack traces to production users", () => {
    expect(boundarySource).toContain("Streama could not finish loading");
    expect(boundarySource).toContain("Reload Streama");
    expect(boundarySource).toContain("import.meta.env.DEV");
    expect(boundarySource).not.toContain("this.state.error?.stack");
  });
});
