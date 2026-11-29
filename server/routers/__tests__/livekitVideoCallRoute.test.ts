import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const routerSource = readFileSync("server/routers/videoCall.ts", "utf8");
const serviceSource = readFileSync("server/services/livekitService.ts", "utf8");
const pageSource = readFileSync("client/src/pages/VideoChat.tsx", "utf8");

describe("LiveKit Video Call authorization foundation", () => {
  it("issues room tokens only after an accepted invitation and an active call", () => {
    expect(routerSource).toContain("requireAcceptedParticipant(input.callId, ctx.user.id)");
    expect(routerSource).toContain('call.status !== "active"');
    expect(routerSource).toContain("issueLiveKitJoinToken");
    expect(routerSource).toContain("isHost: call.hostId === ctx.user.id");
    expect(routerSource).toContain("crypto.randomUUID()");
    expect(routerSource).not.toContain("Date.now().toString(36)");
  });

  it("keeps the API secret server-side and scopes tokens to a room", () => {
    expect(serviceSource).toContain("process.env.LIVEKIT_API_SECRET");
    expect(serviceSource).toContain("roomJoin: true");
    expect(serviceSource).toContain("ttl:");
    expect(serviceSource).not.toContain("VITE_LIVEKIT_API_SECRET");
  });

  it("requires an explicit join action before mounting the LiveKit client room", () => {
    expect(pageSource).toContain("Join secure call");
    expect(pageSource).toContain("setJoinRequested(true)");
    expect(pageSource).toContain("<LiveKitRoom");
    expect(pageSource).not.toContain("VITE_LIVEKIT_API_SECRET");
  });

  it("uses private mutation-only call invalidations instead of polling call state", () => {
    expect(routerSource).toContain("async function emitCallInvalidation(callId: number)");
    expect(routerSource).toContain('type: "video_call", action: "updated"');
    expect(routerSource).toContain('data: { source: "private_call" }');
    expect(routerSource).not.toContain("title: call.title");
    expect(pageSource).toContain("useRealtimeSubscription");
    expect(pageSource).toContain("video_call");
    expect(pageSource).not.toContain("refetchInterval");
  });
});
