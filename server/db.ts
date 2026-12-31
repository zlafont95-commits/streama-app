/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: April 17, 2026
 */

import { eq, and, desc, gt, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { 
  InsertUser, users, 
  subscriptionPlans, InsertSubscriptionPlan,
  payments, InsertPayment,
  pointsRedemptions, InsertPointsRedemption,
  pointsTransactions,
  userTasks, InsertUserTask,
  activeUsers, InsertActiveUser, ActiveUser,
  chatMessages, InsertChatMessage,
  videoInvites, InsertVideoInvite,
  videoInvitePricing, InsertVideoInvitePricing
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      const client = postgres(process.env.DATABASE_URL, { prepare: false, connect_timeout: 5 });
      _db = drizzle(client);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export const db = getDb;

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Subscription Plans
export async function getAllSubscriptionPlans() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true));
}

export async function getSubscriptionPlanByTier(tier: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.tier, tier as any)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createSubscriptionPlan(plan: InsertSubscriptionPlan) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(subscriptionPlans).values(plan);
}

// Payments
export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(payments).values(payment);
  return result;
}

export async function getPaymentsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(payments).where(eq(payments.userId, userId)).orderBy(desc(payments.createdAt));
}

export async function updatePaymentStatus(paymentId: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(payments).set({ status: status as any }).where(eq(payments.id, paymentId));
}

export async function getPointsTransactionsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(pointsTransactions).where(eq(pointsTransactions.userId, userId)).orderBy(desc(pointsTransactions.createdAt));
}

// Points Redemptions
export async function createPointsRedemption(redemption: InsertPointsRedemption) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(pointsRedemptions).values(redemption);
}

export async function getPointsRedemptionsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(pointsRedemptions).where(eq(pointsRedemptions.userId, userId)).orderBy(desc(pointsRedemptions.createdAt));
}

// User Subscription
export async function updateUserSubscription(
  userId: number, 
  tier: string, 
  status: string, 
  expiresAt: Date | null,
  stripeCustomerId?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = {
    subscriptionTier: tier,
    subscriptionStatus: status,
    subscriptionExpiresAt: expiresAt,
  };

  if (stripeCustomerId) {
    updateData.stripeCustomerId = stripeCustomerId;
  }

  await db.update(users).set(updateData).where(eq(users.id, userId));
}

// User Tasks
export async function getUserTasks(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(userTasks).where(eq(userTasks.userId, userId)).orderBy(desc(userTasks.createdAt));
}

export async function createUserTask(task: InsertUserTask) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(userTasks).values(task);
}

export async function updateTaskProgress(taskId: number, currentCount: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const task = await db.select().from(userTasks).where(eq(userTasks.id, taskId)).limit(1);
  if (task.length === 0) throw new Error("Task not found");

  const updateData: any = { currentCount };
  
  if (currentCount >= task[0].targetCount) {
    updateData.status = 'completed';
    updateData.completedAt = new Date();
  }

  await db.update(userTasks).set(updateData).where(eq(userTasks.id, taskId));
}


// Active Users
export async function getActiveUsers() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(activeUsers).where(eq(activeUsers.status, 'online'));
}

export async function updateActiveUserStatus(userId: number, status: 'online' | 'away' | 'offline') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db.select().from(activeUsers).where(eq(activeUsers.userId, userId)).limit(1);
  
  if (existing.length > 0) {
    await db.update(activeUsers).set({ 
      status, 
      lastActivityAt: new Date() 
    }).where(eq(activeUsers.userId, userId));
  } else {
    await db.insert(activeUsers).values({ 
      userId, 
      status,
      lastActivityAt: new Date()
    });
  }
}

export async function setUserOffline(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(activeUsers).set({ 
    status: 'offline' 
  }).where(eq(activeUsers.userId, userId));
}

// Chat Messages
export async function createChatMessage(message: InsertChatMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(chatMessages).values(message);
  return result;
}

export async function getChatHistory(userId1: number, userId2: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select()
    .from(chatMessages)
    .where(
      or(
        and(eq(chatMessages.senderId, userId1), eq(chatMessages.recipientId, userId2)),
        and(eq(chatMessages.senderId, userId2), eq(chatMessages.recipientId, userId1))
      )
    )
    .orderBy(desc(chatMessages.createdAt));
}

export async function markMessagesAsRead(senderId: number, recipientId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(chatMessages)
    .set({ isRead: true })
    .where(
      and(
        eq(chatMessages.senderId, senderId),
        eq(chatMessages.recipientId, recipientId),
        eq(chatMessages.isRead, false)
      )
    );
}

// Video Invites
export async function createVideoInvite(invite: InsertVideoInvite) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(videoInvites).values(invite);
  return result;
}

export async function getVideoInvitesByRecipient(recipientId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select()
    .from(videoInvites)
    .where(eq(videoInvites.recipientId, recipientId))
    .orderBy(desc(videoInvites.createdAt));
}

export async function getVideoInviteBySender(senderId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select()
    .from(videoInvites)
    .where(eq(videoInvites.senderId, senderId))
    .orderBy(desc(videoInvites.createdAt));
}

export async function updateVideoInviteStatus(inviteId: number, status: 'accepted' | 'declined' | 'expired') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(videoInvites)
    .set({ status, updatedAt: new Date() })
    .where(eq(videoInvites.id, inviteId));
}

// Video Invite Pricing
export async function getVideoInvitePricing() {
  const db = await getDb();
  if (!db) return [];

  return await db.select()
    .from(videoInvitePricing)
    .where(eq(videoInvitePricing.isActive, true));
}

export async function getVideoInvitePricingByDuration(durationMinutes: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select()
    .from(videoInvitePricing)
    .where(
      and(
        eq(videoInvitePricing.durationMinutes, durationMinutes),
        eq(videoInvitePricing.isActive, true)
      )
    )
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createVideoInvitePricing(pricing: InsertVideoInvitePricing) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(videoInvitePricing).values(pricing);
}
export * from "./storiliDb";

export async function ensureCreatorCatalogSchema() {
  const database = await getDb();
  if (!database) return;
  try {
    await database.execute(sql`ALTER TABLE creator_catalog_items ADD COLUMN IF NOT EXISTS "priceCents" integer DEFAULT 0 NOT NULL`);
    await database.execute(sql`ALTER TABLE creator_catalog_items ADD COLUMN IF NOT EXISTS "collaboratorsJson" text`);
    await database.execute(sql`ALTER TABLE creator_catalog_items ADD COLUMN IF NOT EXISTS "miltonScreeningJson" text`);
  } catch (err) {
    console.warn("[Schema] Creator catalog column check:", err);
  }
}
