import { Router, Request, Response } from "express";
import { AccessToken, RoomServiceClient } from "livekit-server-sdk";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { userCompanions } from "../../drizzle/petCompanionSchema";
import { getArchetypeById, UserMood } from "../../shared/petCatalog";

const router = Router();

function getUserId(req: Request): number | null {
  const user = (req as any).user;
  return user?.id ? Number(user.id) : null;
}

function getLiveKitClients() {
  const url = process.env.LIVEKIT_URL || "wss://mypay-0o2a5ixj.livekit.cloud";
  const httpUrl = url.replace("wss://", "https://").replace("ws://", "http://");
  const apiKey = process.env.LIVEKIT_API_KEY!;
  const apiSecret = process.env.LIVEKIT_API_SECRET!;
  return {
    wsUrl: url,
    apiKey,
    apiSecret,
    roomService: new RoomServiceClient(httpUrl, apiKey, apiSecret),
  };
}

// 1. Fetch current user's single companion agent
router.get("/me", async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const existing = await db
    .select()
    .from(userCompanions)
    .where(eq(userCompanions.userId, userId))
    .limit(1);

  if (!existing.length) {
    return res.json({ companion: null, needsOnboarding: true });
  }

  return res.json({ companion: existing[0], needsOnboarding: false });
});

// 2. Adopt companion on account creation (enforces 1 agent per user account)
router.post("/adopt", async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { archetypeId, customName } = req.body;
  const archetype = getArchetypeById(archetypeId);
  const roomName = `pet-agent-${userId}`;

  const existing = await db
    .select()
    .from(userCompanions)
    .where(eq(userCompanions.userId, userId))
    .limit(1);

  if (existing.length) {
    return res.status(409).json({
      error: "Account already has an active companion agent",
      companion: existing[0],
    });
  }

  const [created] = await db
    .insert(userCompanions)
    .values({
      userId,
      archetypeId: archetype.id,
      customName: (customName || archetype.name).trim().slice(0, 32),
      habitat: archetype.habitat,
      voiceId: archetype.voiceId,
      personalityPrompt: archetype.personalityPrompt,
      currentMood: "playful",
      livekitRoomName: roomName,
      equippedLoadout: {},
    })
    .returning();

  return res.json({ companion: created });
});

// 3. Provision isolated LiveKit room & dispatch Agent Milton for this user's companion
router.post("/milton-session", async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const [companion] = await db
    .select()
    .from(userCompanions)
    .where(eq(userCompanions.userId, userId))
    .limit(1);

  if (!companion) {
    return res.status(404).json({ error: "No companion adopted yet", needsOnboarding: true });
  }

  const { wsUrl, apiKey, apiSecret, roomService } = getLiveKitClients();
  const roomName = `pet-agent-${userId}`;

  const roomMetadata = JSON.stringify({
    agentTarget: "Milton",
    isolatedUserId: userId,
    companionId: companion.id,
    companionName: companion.customName,
    archetypeId: companion.archetypeId,
    habitat: companion.habitat,
    voiceId: companion.voiceId,
    personalityPrompt: companion.personalityPrompt,
    currentMood: companion.currentMood,
    equippedLoadout: companion.equippedLoadout,
  });

  try {
    await roomService.createRoom({
      name: roomName,
      emptyTimeout: 300,
      maxParticipants: 2, // Strictly 1 User + 1 Agent Milton instance
      metadata: roomMetadata,
    });
  } catch {
    await roomService.updateRoomMetadata(roomName, roomMetadata).catch(() => {});
  }

  const token = new AccessToken(apiKey, apiSecret, {
    identity: `user-${userId}`,
    name: (req as any).user?.name || `User-${userId}`,
  });

  token.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });

  return res.json({
    token: await token.toJwt(),
    roomName,
    livekitUrl: wsUrl,
    companion,
  });
});

// 4. Sync mood from Streama conversation & broadcast into the user's LiveKit room
router.post("/mood", async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { mood, textSample } = req.body as { mood?: UserMood; textSample?: string };
  let resolvedMood: UserMood = mood || "calm";

  if (!mood && textSample) {
    const t = textSample.toLowerCase();
    if (/(awesome|let's go|hype|fire|amazing|win|excited|love this|!{2,})/.test(t)) resolvedMood = "hyped";
    else if (/(sad|tired|down|stressed|lonely|miss|sigh|cry)/.test(t)) resolvedMood = "melancholy";
    else if (/(work|code|study|focus|build|plan|analyze)/.test(t)) resolvedMood = "focused";
    else if (/(haha|lol|funny|joke|play|game|meme)/.test(t)) resolvedMood = "playful";
    else if (/(chill|relax|sleep|cozy|rain|tea|music|night)/.test(t)) resolvedMood = "cozy";
  }

  const [updated] = await db
    .update(userCompanions)
    .set({ currentMood: resolvedMood, updatedAt: new Date() })
    .where(eq(userCompanions.userId, userId))
    .returning();

  if (updated) {
    const { roomService } = getLiveKitClients();
    const payload = new TextEncoder().encode(
      JSON.stringify({ type: "MOOD_SHIFT", mood: resolvedMood, timestamp: Date.now() })
    );
    await roomService
      .sendData(`pet-agent-${userId}`, payload, 1 /* RELIABLE */)
      .catch(() => {});
  }
  return res.json({ mood: resolvedMood, companion: updated ?? null });
});

export default router;
