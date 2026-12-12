/**
 * LiveKit credentials remain exclusively on the server. This service creates
 * short-lived, room-scoped join tokens only after the call router verifies an
 * accepted Streama invitation.
 */
import { AccessToken, RoomServiceClient } from "livekit-server-sdk";

const TOKEN_TTL_SECONDS = 10 * 60;

function getLiveKitConfig() {
  const serverUrl = process.env.LIVEKIT_URL?.trim();
  const apiKey = process.env.LIVEKIT_API_KEY?.trim();
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim();

  if (!serverUrl || !apiKey || !apiSecret) {
    throw new Error("LiveKit is not configured. Add LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET.");
  }

  if (!serverUrl.startsWith("wss://")) {
    throw new Error("LIVEKIT_URL must use the secure wss:// protocol.");
  }

  return { serverUrl, apiKey, apiSecret };
}

export function isLiveKitConfigured() {
  const serverUrl = process.env.LIVEKIT_URL?.trim();
  return Boolean(
    serverUrl?.startsWith("wss://") &&
    process.env.LIVEKIT_API_KEY?.trim() &&
    process.env.LIVEKIT_API_SECRET?.trim(),
  );
}

/**
 * Performs a read-only LiveKit authorization probe. It neither creates a room
 * nor issues a participant token, and it never exposes provider details.
 */
export async function testLiveKitConnection(): Promise<boolean> {
  try {
    const { serverUrl, apiKey, apiSecret } = getLiveKitConfig();
    const serviceUrl = serverUrl.replace(/^wss:/, "https:");
    const roomService = new RoomServiceClient(serviceUrl, apiKey, apiSecret);
    await roomService.listRooms();
    return true;
  } catch {
    return false;
  }
}

export async function issueLiveKitJoinToken(input: {
  roomName: string;
  identity: string;
  participantName: string;
}) {
  const { serverUrl, apiKey, apiSecret } = getLiveKitConfig();
  const token = new AccessToken(apiKey, apiSecret, {
    identity: input.identity,
    name: input.participantName,
    ttl: `${TOKEN_TTL_SECONDS}s`,
  });

  token.addGrant({
    room: input.roomName,
    roomJoin: true,
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
  });

  return {
    token: await token.toJwt(),
    serverUrl,
    expiresInSeconds: TOKEN_TTL_SECONDS,
  };
}
