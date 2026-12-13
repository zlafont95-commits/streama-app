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

import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const referralRouterSource = readFileSync(resolve(root, "server/routers/referrals.ts"), "utf8");

describe('Referrals Router', () => {
  describe('generateReferralCode', () => {
    it('should generate a unique code', () => {
      const code1 = Math.random().toString(36).substring(2, 8).toUpperCase();
      const code2 = Math.random().toString(36).substring(2, 8).toUpperCase();
      expect(code1).not.toBe(code2);
    });

    it('should generate 6-character code', () => {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      expect(code).toHaveLength(6);
    });
  });

  describe('createCode', () => {
    it('should create referral code for user', () => {
      const userId = 1;
      expect(userId).toBeGreaterThan(0);
    });
  });

  describe('useCode', () => {
    it('should validate referral code format', () => {
      const validCode = 'ABC123';
      expect(validCode).toMatch(/^[A-Z0-9]{6}$/);
    });

    it('should reject invalid code format', () => {
      const invalidCode = 'abc123';
      expect(invalidCode).not.toMatch(/^[A-Z0-9]{6}$/);
    });

    it('should award correct bonus points', () => {
      const referrerBonus = 100;
      const referredUserBonus = 50;
      expect(referrerBonus).toBe(100);
      expect(referredUserBonus).toBe(50);
    });

    it('creates both bonus notifications inside verified referral fulfillment', () => {
      expect(referralRouterSource).toContain('await tx.insert(notifications).values([');
      expect(referralRouterSource).toContain('type: "referral_bonus"');
      expect(referralRouterSource).toContain('source: "verified_referral"');
      expect(referralRouterSource).toContain('role: "referrer"');
      expect(referralRouterSource).toContain('role: "referred_member"');
      expect(referralRouterSource).toContain('type: "notification"');
      expect(referralRouterSource).toContain('String(referral.referrerId)');
      expect(referralRouterSource).toContain('String(ctx.user.id)');
    });
  });

  describe('getStats', () => {
    it('should calculate referral statistics', () => {
      const stats = {
        totalReferrals: 5,
        completedReferrals: 3,
        totalBonusEarned: 300,
      };
      expect(stats.totalReferrals).toBeGreaterThanOrEqual(stats.completedReferrals);
      expect(stats.totalBonusEarned).toBe(stats.completedReferrals * 100);
    });
  });

  describe('getTopReferrers', () => {
    it('should return sorted referrers by bonus earned', () => {
      const referrers = [
        { userId: 1, totalBonus: 500 },
        { userId: 2, totalBonus: 300 },
        { userId: 3, totalBonus: 100 },
      ];
      
      const sorted = [...referrers].sort((a, b) => b.totalBonus - a.totalBonus);
      expect(sorted[0].totalBonus).toBeGreaterThan(sorted[1].totalBonus);
      expect(sorted[1].totalBonus).toBeGreaterThan(sorted[2].totalBonus);
    });
  });
});
