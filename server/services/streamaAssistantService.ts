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
  await (db.insert(streamaAssistantProfiles).values(values) as any).onDuplicateKeyUpdate({ set: values });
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
