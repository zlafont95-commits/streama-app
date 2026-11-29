/*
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
 * Last Updated: May 9, 2026
 */

import { eq, desc, and, ne } from 'drizzle-orm';
import { getDb } from '../db';
import { users, payments, subscriptionPlans } from '../../drizzle/schema';

/**
 * Get subscription plans
 */
export async function getSubscriptionPlansDb() {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(subscriptionPlans)
    .where(eq(subscriptionPlans.isActive, true))
    .orderBy(subscriptionPlans.price);
}

/**
 * Get user subscription
 */
export async function getUserSubscriptionDb(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user.length) throw new Error('User not found');

  const plan = await db
    .select()
    .from(subscriptionPlans)
    .where(eq(subscriptionPlans.tier, user[0].subscriptionTier))
    .limit(1);

  return {
    userId,
    tier: user[0].subscriptionTier,
    status: user[0].subscriptionStatus,
    expiresAt: user[0].subscriptionExpiresAt,
    plan: plan.length ? plan[0] : null,
  };
}

/**
 * Get payment history for user
 */
export async function getPaymentHistoryDb(userId: number, limit: number, offset: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(payments)
    .where(and(eq(payments.userId, userId), eq(payments.status, 'completed')))
    .orderBy(desc(payments.createdAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Get total revenue
 */
export async function getTotalRevenueDb() {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const result = await db
    .select()
    .from(payments)
    .where(eq(payments.status, 'completed'));

  const total = result.reduce((sum, payment) => sum + (payment.amount || 0), 0);
  return total;
}

/**
 * Get revenue by subscription tier
 */
export async function getRevenueByTierDb() {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const result = await db
    .select()
    .from(payments)
    .where(eq(payments.status, 'completed'));

  const tiers: Record<string, number> = {};
  result.forEach((payment) => {
    if (payment.subscriptionTier) {
      tiers[payment.subscriptionTier] = (tiers[payment.subscriptionTier] || 0) + (payment.amount || 0);
    }
  });

  return tiers;
}

/**
 * Get payment count by status
 */
export async function getPaymentCountByStatusDb() {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const result = await db.select().from(payments);

  const counts: Record<string, number> = {};
  result.forEach((payment) => {
    counts[payment.status] = (counts[payment.status] || 0) + 1;
  });

  return counts;
}

/**
 * Get paid-tier accounts marked active in persisted subscription state.
 */
export async function getActivePaidTierAccountCountDb() {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const result = await db
    .select()
    .from(users)
    .where(and(eq(users.subscriptionStatus, 'active'), ne(users.subscriptionTier, 'free')));

  return result.length;
}

/**
 * Get subscription tiers distribution
 */
export async function getSubscriptionDistributionDb() {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const result = await db.select().from(users);

  const distribution: Record<string, number> = {};
  result.forEach((user) => {
    distribution[user.subscriptionTier] = (distribution[user.subscriptionTier] || 0) + 1;
  });

  return distribution;
}
