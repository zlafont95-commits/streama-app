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

import { eq, desc, gte } from 'drizzle-orm';
import { getDb } from '../db';
import { users, pointsTransactions, pointsRedemptions } from '../../drizzle/schema';

/**
 * Get user points and tier
 */
export async function getUserPointsDb(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user.length) throw new Error('User not found');

  const totalPoints = user[0].points || 0;
  const tier = totalPoints < 5000 ? 'Bronze' : totalPoints < 15000 ? 'Silver' : totalPoints < 30000 ? 'Gold' : 'Platinum';

  return {
    userId,
    totalPoints,
    tier,
    subscriptionTier: user[0].subscriptionTier,
  };
}

/**
 * Get points transactions for user
 */
export async function getPointsTransactionsDb(userId: number, limit: number, offset: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(pointsTransactions)
    .where(eq(pointsTransactions.userId, userId))
    .orderBy(desc(pointsTransactions.createdAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Get leaderboard
 */
export async function getLeaderboardDb(limit: number, offset: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select({
      id: users.id,
      name: users.name,
      points: users.points,
    })
    .from(users)
    .where(gte(users.points, 0))
    .orderBy(desc(users.points))
    .limit(limit)
    .offset(offset);
}

/**
 * Get user rank on leaderboard
 */
export async function getUserRankDb(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user.length) throw new Error('User not found');

  // Count users with more points
  const higherRanked = await db
    .select()
    .from(users)
    .where(gte(users.points, user[0].points || 0));

  return {
    userId,
    rank: higherRanked.length,
    points: user[0].points || 0,
  };
}

/**
 * Get redemption history
 */
export async function getRedemptionHistoryDb(userId: number, limit: number, offset: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(pointsRedemptions)
    .where(eq(pointsRedemptions.userId, userId))
    .orderBy(desc(pointsRedemptions.createdAt))
    .limit(limit)
    .offset(offset);
}
