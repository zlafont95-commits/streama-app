import { AccessToken, AgentDispatchClient } from "livekit-server-sdk";
import { and, eq, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { streamaAssistantFeedback, streamaAssistantProfiles } from "../../drizzle/schema";
import {
  STREAMA_ASSISTANT_DESTINATIONS,
  type StreamaAssistantResponseStyle,
  type StreamaAssistantRouteCategory,
} from "../../shared/streamaAssistant";
import { getDb } from "../db";
import { invokeLLM } from "../_core/llm";

const ASSISTANT_MODEL = "gpt-5-mini";

type AssistantSettings = {
  enabled?: boolean;
  learningEnabled?: boolean;
  responseStyle?: StreamaAssistantResponseStyle;
};

function unavailable(message: string): never {
  throw new TRPCError({ code: "PRECONDITION_FAILED", message });
}

function fallback(routeCategory: StreamaAssistantRouteCategory) {
  return "The Streama Assistant is temporarily unavailable. You can still use the suggested Streama destination if it fits what you want to do.";
}

export async function getStreamaAssistantState(userId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Assistant preference storage is unavailable." });

  const profile = (await db.select().from(streamaAssistantProfiles).where(eq(streamaAssistantProfiles.userId, userId)).limit(1))[0];
  const [summary] = await db.select({
    helpful: sql<number>`sum(case when ${streamaAssistantFeedback.signal} = 'helpful' then 1 else 0 end)`,
    notHelpful: sql<number>`sum(case when ${streamaAssistantFeedback.signal} = 'not_helpful' then 1 else 0 end)`,
  }).from(streamaAssistantFeedback).where(eq(streamaAssistantFeedback.userId, userId));

  return {
    enabled: profile?.enabled ?? false,
    learningEnabled: profile?.learningEnabled ?? false,
    responseStyle: profile?.responseStyle ?? "balanced",
    persisted: Boolean(profile),
    feedbackSummary: { helpful: Number(summary?.helpful ?? 0), notHelpful: Number(summary?.notHelpful ?? 0) },
  };
}

export async function updateStreamaAssistantSettings(userId: number, input: AssistantSettings) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Assistant preference storage is unavailable." });
  const enabled = input.enabled;
  const values = {
    userId,
    ...(enabled === undefined ? {} : { enabled, enabledAt: enabled ? new Date() : null, disabledAt: enabled ? null : new Date() }),
    ...(input.learningEnabled === undefined ? {} : { learningEnabled: enabled === false ? false : input.learningEnabled }),
    ...(input.responseStyle === undefined ? {} : { responseStyle: input.responseStyle }),
  };
  await db.insert(streamaAssistantProfiles).values(values).onDuplicateKeyUpdate({ set: values });
  return getStreamaAssistantState(userId);
}

export async function clearStreamaAssistantMemory(userId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Assistant preference storage is unavailable." });
  await db.delete(streamaAssistantFeedback).where(eq(streamaAssistantFeedback.userId, userId));
  await db.update(streamaAssistantProfiles).set({ learningEnabled: false, responseStyle: "balanced" }).where(eq(streamaAssistantProfiles.userId, userId));
  return { cleared: true };
}

export async function recordStreamaAssistantFeedback(userId: number, signal: "helpful" | "not_helpful", routeCategory: StreamaAssistantRouteCategory) {
  const state = await getStreamaAssistantState(userId);
  if (!state.enabled || !state.learningEnabled) return { accepted: false, reason: "Learning is disabled for this account." };
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Assistant preference storage is unavailable." });
  await db.insert(streamaAssistantFeedback).values({ userId, signal, routeCategory });
  return { accepted: true };
}

export async function getStreamaAssistantReply(userId: number, message: string | undefined, routeCategory: StreamaAssistantRouteCategory) {
  const state = await getStreamaAssistantState(userId);
  const destination = STREAMA_ASSISTANT_DESTINATIONS[routeCategory];
  if (!state.enabled) {
    return { enabled: false, fallback: false, guidance: "Enable the Streama Assistant in its controls to receive optional guidance.", destination };
  }

  const safeMessage = (message ?? "Offer one optional, concise next step for this Streama feature.").slice(0, 500);
  try {
    const agentUrl = process.env.AGENT_SIDECAR_URL;
    if (agentUrl) {
      const agentRes = await fetch(`${agentUrl.replace(/\/$/, "")}/dispatch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-agent-secret": process.env.AGENT_WEBHOOK_SECRET || "",
        },
        body: JSON.stringify({
          userId,
          message: safeMessage,
          routeCategory,
          responseStyle: state.responseStyle,
          feedbackSummary: state.feedbackSummary,
        }),
      });
      if (agentRes.ok) {
        const agentData = await agentRes.json();
        const reply = typeof agentData.reply === "string" ? agentData.reply.trim() : "";
        if (reply) {
          return { enabled: true, fallback: false, guidance: reply, destination };
        }
      }
    }
    const response = await invokeLLM({
      model: ASSISTANT_MODEL,
      maxTokens: 160,
      messages: [
        {
          role: "system",
          content: `You are Streama Assistant, an optional interface guide. The member selected response style '${state.responseStyle}' and is currently in '${routeCategory}'. Their aggregated explicit feedback is helpful=${state.feedbackSummary.helpful}, not_helpful=${state.feedbackSummary.notHelpful}. Give one concise optional interface suggestion. You have no access to private media history, private messages, social relationships, payments, subscriptions, credentials, provider systems, or other members. Never claim otherwise. Never make a purchase, modify content, send a message, invite someone, change settings, choose a URL, or initiate any action. The member remains in control.`,
        },
        { role: "user", content: safeMessage },
      ],
    });
    const rawContent = response.choices[0]?.message?.content;
    const content = typeof rawContent === "string" ? rawContent.trim() : "";
    return { enabled: true, fallback: !content, guidance: content || fallback(routeCategory), destination };
  } catch {
    return { enabled: true, fallback: true, guidance: fallback(routeCategory), destination };
  }
}


export async function startStreamaAssistantVoiceSession(
  userId: number,
  userName: string | null | undefined,
  routeCategory: StreamaAssistantRouteCategory
) {
  const state = await getStreamaAssistantState(userId);
  if (!state.enabled) {
    throw new Error("Enable the Streama Assistant in its controls to start a voice session.");
  }

  const livekitUrl = process.env.LIVEKIT_URL;
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const agentName = process.env.LIVEKIT_AGENT_NAME || "Milton";

  if (!livekitUrl || !apiKey || !apiSecret) {
    throw new Error("LiveKit credentials are missing in .env");
  }

  const roomName = `streama-assistant-${userId}-${Date.now()}`;
  const httpUrl = livekitUrl.replace(/^wss:/, "https:").replace(/^ws:/, "http:");

  const dispatchClient = new AgentDispatchClient(httpUrl, apiKey, apiSecret);
  await dispatchClient.createDispatch(roomName, agentName, {
    metadata: JSON.stringify({
      userId,
      routeCategory,
      responseStyle: state.responseStyle,
      feedbackSummary: state.feedbackSummary,
    }),
  });

  const at = new AccessToken(apiKey, apiSecret, {
    identity: `user-${userId}`,
    name: userName || `Member ${userId}`,
  });
  at.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
  });

  return {
    roomName,
    serverUrl: livekitUrl,
    token: await at.toJwt(),
    routeCategory,
    responseStyle: state.responseStyle,
  };
}
