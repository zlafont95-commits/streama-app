/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("no mock data production boundary", () => {
  it("does not retain source-rewrite utilities that inject placeholder assets", () => {
    [
      "scripts/connect-backend-apis.mjs",
      "scripts/convert-all-pages-to-grid.mjs",
      "scripts/fix-typescript-errors.mjs",
      "scripts/connect-all-apis.mjs",
    ].forEach(path => expect(existsSync(resolve(root, path))).toBe(false));
  });

  it("uses unavailable-name and unavailable-timestamp states instead of fabricated identity or time data", () => {
    const friendSync = read("client/src/pages/FriendSync.tsx");
    const groupChat = read("client/src/pages/GroupChat.tsx");
    const messages = read("client/src/pages/Messages.tsx");

    [friendSync, groupChat, messages].forEach(source => {
      expect(source).not.toContain('|| "Streama member"');
      expect(source).not.toContain('|| "A friend"');
    });
    expect(friendSync).toContain("Name unavailable");
    expect(groupChat).toContain("Timestamp unavailable");
    expect(groupChat).not.toContain("Date.now()");
    expect(messages).toContain("Name unavailable");
  });
});
