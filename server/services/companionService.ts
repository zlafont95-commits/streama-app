import { and, desc, eq } from "drizzle-orm";
import { companionInteractions, companionSkillProgress, userCompanions } from "../../drizzle/schema";
import { invokeLLM } from "../_core/llm";
import { getDb } from "../db";
import { realtimeManager } from "./realtimeSubscriptions";
import {
  COMPANION_LABELS,
  COMPANION_NAVIGATION_DESTINATIONS,
  COMPANION_SKILL_BY_TYPE,
  getActiveCompanionSkill,
  type CompanionRouteCategory,
  type CompanionType,
} from "../../shared/companion";

const LEVEL_EXPERIENCE = 60;
const MAX_LEVEL = 20;
// Verified against the live Manus model catalog on 2026-08-22. Keep this call
// server-owned; never expose model credentials or call an LLM from the client.
const COMPANION_MODEL = "gpt-5-mini";

type CompanionInteractionType = "selected" | "pet" | "discovery" | "liked_song" | "playlist_updated" | "watch_party" | "group_activity" | "reward_claimed" | "reflection_requested";

const EXPERIENCE_BY_INTERACTION: Record<CompanionInteractionType, number> = {
  selected: 0,
  pet: 1,
  discovery: 3,
  liked_song: 2,
  playlist_updated: 3,
  watch_party: 5,
  group_activity: 4,
  reward_claimed: 2,
  reflection_requested: 1,
};

const INTERACTION_COOLDOWN_MS: Record<CompanionInteractionType, number> = {
  selected: 0,
  pet: 30_000,
  discovery: 60_000,
  liked_song: 60_000,
  playlist_updated: 120_000,
  watch_party: 120_000,
  group_activity: 120_000,
  reward_claimed: 120_000,
  reflection_requested: 60_000,
};

const SKILL_INTERACTIONS: Record<string, CompanionInteractionType[]> = {
  discovery_sense: ["discovery", "liked_song"],
  queue_flow: ["playlist_updated"],
  party_pulse: ["watch_party"],
  social_harmony: ["group_activity"],
  echo_memory: ["reflection_requested"],
};

function experienceToLevel(experience: number) {
  return Math.min(MAX_LEVEL, Math.max(1, Math.floor(experience / LEVEL_EXPERIENCE) + 1));
}

function safeMetadata(metadata?: Record<string, unknown>) {
  if (!metadata) return null;
  const permitted = Object.fromEntries(
    Object.entries(metadata)
      .filter(([key, value]) => ["route", "count", "source"].includes(key) && ["string", "number", "boolean"].includes(typeof value))
      .slice(0, 3),
  );
  return Object.keys(permitted).length ? JSON.stringify(permitted) : null;
}

export async function getCompanionState(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const companion = await db.select().from(userCompanions).where(eq(userCompanions.userId, userId)).limit(1);
  if (!companion[0]) return null;
  const skills = await db
    .select()
    .from(companionSkillProgress)
    .where(eq(companionSkillProgress.companionId, companion[0].id));
  const recentActivity = await db
    .select()
    .from(companionInteractions)
    .where(and(eq(companionInteractions.userId, userId), eq(companionInteractions.companionId, companion[0].id)))
    .orderBy(desc(companionInteractions.createdAt))
    .limit(6);
  return { companion: companion[0], skills, recentActivity };
}

export async function selectCompanion(userId: number, petType: CompanionType, displayName: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getCompanionState(userId);
  if (existing) return { ...existing, created: false };

  await db.insert(userCompanions).values({ userId, petType, displayName, roamingEnabled: false, appearance: JSON.stringify({ variant: "default" }) });
  const state = await getCompanionState(userId);
  if (!state) throw new Error("Unable to create companion");
  const primarySkill = COMPANION_SKILL_BY_TYPE[petType];
  await db.insert(companionSkillProgress).values({ companionId: state.companion.id, skill: primarySkill, level: 1, experience: 0, unlocked: true });
  await db.insert(companionInteractions).values({ userId, companionId: state.companion.id, interactionType: "selected", experienceEarned: 0, metadata: JSON.stringify({ source: "onboarding" }) });
  const created = await getCompanionState(userId);
  realtimeManager.sendToUser(String(userId), { type: "companion:selected", companion: created?.companion });
  return { ...created!, created: true };
}

export async function recordCompanionInteraction(userId: number, interactionType: CompanionInteractionType, metadata?: Record<string, unknown>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const state = await getCompanionState(userId);
  if (!state) throw new Error("Choose a companion before interacting");

  const recentSameInteraction = state.recentActivity.find(interaction => interaction.interactionType === interactionType);
  if (recentSameInteraction && Date.now() - new Date(recentSameInteraction.createdAt).getTime() < INTERACTION_COOLDOWN_MS[interactionType]) {
    return state;
  }

  const experienceEarned = EXPERIENCE_BY_INTERACTION[interactionType];
  const nextExperience = state.companion.experience + experienceEarned;
  const nextLevel = experienceToLevel(nextExperience);
  const affinityGain = interactionType === "pet" ? 1 : 0;
  const nextAffinity = Math.min(100, state.companion.affinity + affinityGain);

  await db.insert(companionInteractions).values({
    userId,
    companionId: state.companion.id,
    interactionType,
    experienceEarned,
    metadata: safeMetadata(metadata),
  });
  await db
    .update(userCompanions)
    .set({ experience: nextExperience, level: nextLevel, affinity: nextAffinity, mood: interactionType === "group_activity" ? "social" : "happy", lastInteractionAt: new Date() })
    .where(eq(userCompanions.id, state.companion.id));

  const skill = getActiveCompanionSkill(state.companion.petType as CompanionType, state.skills);
  if (skill && experienceEarned > 0 && SKILL_INTERACTIONS[skill.skill]?.includes(interactionType)) {
    const skillExperience = skill.experience + experienceEarned;
    await db
      .update(companionSkillProgress)
      .set({ experience: skillExperience, level: experienceToLevel(skillExperience), lastUsedAt: new Date() })
      .where(eq(companionSkillProgress.id, skill.id));
  }

  const updated = await getCompanionState(userId);
  realtimeManager.sendToUser(String(userId), {
    type: nextLevel > state.companion.level ? "companion:level_up" : "companion:experience",
    companion: updated?.companion,
    experienceEarned,
  });
  return updated!;
}

export async function setCompanionRoaming(userId: number, roamingEnabled: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const state = await getCompanionState(userId);
  if (!state) throw new Error("Choose a companion before changing roaming settings");
  await db.update(userCompanions).set({ roamingEnabled }).where(eq(userCompanions.id, state.companion.id));
  return getCompanionState(userId);
}

export async function updateCompanionProfile(
  userId: number,
  input: { petType?: CompanionType; displayName?: string; appearance?: { accent?: string; badge?: string } },
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const state = await getCompanionState(userId);
  if (!state) throw new Error("Choose a companion before updating its profile");

  const nextPetType = input.petType ?? (state.companion.petType as CompanionType);
  const nextAppearance = input.appearance ? JSON.stringify(input.appearance) : state.companion.appearance;
  await db
    .update(userCompanions)
    .set({
      petType: nextPetType,
      displayName: input.displayName?.trim() || state.companion.displayName,
      appearance: nextAppearance,
      updatedAt: new Date(),
    })
    .where(eq(userCompanions.id, state.companion.id));

  const skillForPet = COMPANION_SKILL_BY_TYPE[nextPetType];
  const hasSkill = state.skills.some(skill => skill.skill === skillForPet);
  if (!hasSkill) {
    await db.insert(companionSkillProgress).values({
      companionId: state.companion.id,
      skill: skillForPet,
      level: 1,
      experience: 0,
      unlocked: true,
    });
  }

  const updated = await getCompanionState(userId);
  realtimeManager.sendToUser(String(userId), { type: "companion:profile_updated", companion: updated?.companion });
  return updated!;
}

export async function getCompanionReply(userId: number, userMessage?: string) {
  const state = await getCompanionState(userId);
  if (!state) throw new Error("Choose a companion before asking for help");
  const type = state.companion.petType as CompanionType;
  const definition = COMPANION_LABELS[type];
  const signatureSkill = COMPANION_SKILL_BY_TYPE[type];
  const skillLevel = state.skills.find(skill => skill.skill === signatureSkill)?.level ?? 1;
  const sanitizedMessage = (userMessage ?? "Give me a short, optional suggestion for this part of Streama.").slice(0, 500);
  const fallback = `${definition.label} is ready to help with ${definition.skillLabel}. Try a small next step that feels good for you.`;
  try {
    const response = await invokeLLM({
      model: COMPANION_MODEL,
      maxTokens: 140,
      messages: [
        { role: "system", content: `You are ${definition.label}, a warm Streama companion. Your distinct role is ${definition.skillLabel}, currently at skill level ${skillLevel} and companion level ${state.companion.level}. Give one concise, optional music or community suggestion. Never claim access to private data, never ask for credentials, never make purchases, messages, invitations, or queue changes, and say that the user remains in control.` },
        { role: "user", content: sanitizedMessage },
      ],
    });
    const content = response.choices[0]?.message?.content;
    return { reply: typeof content === "string" && content.trim() ? content.trim().slice(0, 700) : fallback, fallback: false };
  } catch {
    return { reply: fallback, fallback: true };
  }
}

export async function getCompanionSkillGuidance(
  userId: number,
  routeCategory: CompanionRouteCategory,
) {
  const state = await getCompanionState(userId);
  if (!state) throw new Error("Choose a companion before asking for skill guidance");
  const type = state.companion.petType as CompanionType;
  const definition = COMPANION_LABELS[type];
  const signatureSkill = COMPANION_SKILL_BY_TYPE[type];
  const skillLevel = state.skills.find(skill => skill.skill === signatureSkill)?.level ?? 1;
  const destination = COMPANION_NAVIGATION_DESTINATIONS[routeCategory];
  const fallbackBySkill: Record<CompanionType, string> = {
    lumina: "Try saving one discovery you genuinely want to revisit, then use it as the start of your next listening trail.",
    rhythmix: "Pick one mood for your queue, then make the next track support that energy instead of simply adding more songs.",
    sonicwing: "Start with one low-pressure shared moment, such as a favorite lyric or a track everyone can react to together.",
    harmonia: "Invite participation with a small, specific question and leave room for everyone to opt in at their own pace.",
    echoform: "Choose one recent listening moment worth remembering, then use that feeling to guide what you explore next.",
  };
  try {
    const response = await invokeLLM({
      model: COMPANION_MODEL,
      maxTokens: 120,
      messages: [
        { role: "system", content: `You are ${definition.label}, Streama's ${definition.skillLabel} companion at skill level ${skillLevel}. Give exactly one concise, optional suggestion for the route category '${routeCategory}'. You have no access to personal data, playlists, chats, payments, or other users. Do not claim otherwise. Never initiate an action, change a queue, send a message, invite someone, make a purchase, or choose a URL. The server will offer one fixed Streama destination only after the user confirms. The user remains in control.` },
        { role: "user", content: "Offer a helpful next step using only the route category and your companion skill." },
      ],
    });
    const content = response.choices[0]?.message?.content;
    return { guidance: typeof content === "string" && content.trim() ? content.trim().slice(0, 600) : fallbackBySkill[type], destination, fallback: false };
  } catch {
    return { guidance: fallbackBySkill[type], destination, fallback: true };
  }
}
