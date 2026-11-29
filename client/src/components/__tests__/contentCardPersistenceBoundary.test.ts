/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const card = readFileSync(resolve(process.cwd(), "client/src/components/ContentCard.tsx"), "utf8");

describe("content card reaction production boundary", () => {
  it("delegates a like action to its caller without simulating a persisted reaction locally", () => {
    expect(card).toContain("if (!onLike) return;");
    expect(card).toContain("onLike();");
    expect(card).not.toContain("const [isLiked");
    expect(card).not.toContain("setIsLiked");
    expect(card).not.toContain("fill-current");
  });

  it("retains layout-only hover controls without generating content records", () => {
    expect(card).toContain("const [isHovered, setIsHovered]");
    expect(card).toContain("onPlay || onLike || onMore");
    expect(card).not.toContain("mockContent");
    expect(card).not.toContain("Math.random");
  });
});
