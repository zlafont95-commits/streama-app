/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/videoCall.ts"), "utf8");

describe("private LiveKit room creation boundary", () => {
  it("reads the MySQL insert header from Drizzle's result array before creating participant records", () => {
    expect(source).toContain("const [insertedRoom] = await db.insert(videoCallRooms).values");
    expect(source).toContain("const callId = Number(insertedRoom.insertId)");
    expect(source).not.toContain("Number((result as { insertId?: number }).insertId)");
  });

  it("preserves accepted-friend authorization and server-owned opaque room naming", () => {
    expect(source).toContain("Private calls can only invite accepted Streama friends.");
    expect(source).toContain("const roomName = `streama-call-${crypto.randomUUID()}`");
    expect(source).toContain("videoCallParticipants");
  });
});
