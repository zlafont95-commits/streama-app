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

/**
 * Streama - Points & Rewards Service
 * 
 * Manages user points, achievements, referrals, and reward redemption.
 * 
 * @module services/pointsService
 */

export interface UserPoints {
  totalPoints: number;
  availablePoints: number;
  spentPoints: number;
  pointsBalance: number;
  lastEarned: Date;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  pointsReward: number;
  condition: string;
  unlockedAt?: Date;
  isUnlocked: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Referral {
  id: string;
  referralCode: string;
  referredUserId: string;
  referredUsername: string;
  referredEmail: string;
  pointsEarned: number;
  status: 'pending' | 'completed' | 'expired';
  referredAt: Date;
  completedAt?: Date;
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
  category: 'premium_feature' | 'exclusive_content' | 'discount' | 'other';
  icon: string;
  expiresAt?: Date;
  isAvailable: boolean;
}

export interface PointsTransaction {
  id: string;
  type: 'earned' | 'spent' | 'bonus' | 'refunded';
  amount: number;
  reason: string;
  relatedId?: string; // Song ID, achievement ID, etc.
  timestamp: Date;
  balance: number;
}

class PointsService {
  private apiUrl = '/api/trpc';

  /**
   * Get user's current points
   */
  async getUserPoints(): Promise<UserPoints> {
    try {
      const response = await fetch(`${this.apiUrl}/points.getUserPoints`);
      const data = await response.json();
      return data.result.data || {
        totalPoints: 0,
        availablePoints: 0,
        spentPoints: 0,
        pointsBalance: 0,
        lastEarned: new Date(),
      };
    } catch (error) {
      console.error('Get user points error:', error);
      return {
        totalPoints: 0,
        availablePoints: 0,
        spentPoints: 0,
        pointsBalance: 0,
        lastEarned: new Date(),
      };
    }
  }

  /**
   * Get all achievements
   */
  async getAchievements(): Promise<Achievement[]> {
    try {
      const response = await fetch(`${this.apiUrl}/points.getAchievements`);
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get achievements error:', error);
      return [];
    }
  }

  /**
   * Get unlocked achievements only
   */
  async getUnlockedAchievements(): Promise<Achievement[]> {
    const achievements = await this.getAchievements();
    return achievements.filter((a) => a.isUnlocked);
  }

  /**
   * Get locked achievements only
   */
  async getLockedAchievements(): Promise<Achievement[]> {
    const achievements = await this.getAchievements();
    return achievements.filter((a) => !a.isUnlocked);
  }

  /**
   * Add points for action
   */
  async addPoints(
    amount: number,
    reason: string,
    relatedId?: string
  ): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/points.addPoints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, reason, relatedId }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Add points error:', error);
      return false;
    }
  }

  /**
   * Award points for streaming
   */
  async awardStreamingPoints(songId: string, duration: number): Promise<number> {
    // 1 point per song streamed
    const points = 1;
    await this.addPoints(points, `Streamed song`, songId);
    return points;
  }

  /**
   * Award points for referral
   */
  async awardReferralPoints(referredUserId: string): Promise<number> {
    // 100 points per successful referral
    const points = 100;
    await this.addPoints(points, `Referral bonus`, referredUserId);
    return points;
  }

  /**
   * Award points for achievement
   */
  async awardAchievementPoints(achievementId: string): Promise<number> {
    try {
      const response = await fetch(
        `${this.apiUrl}/points.awardAchievementPoints`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ achievementId }),
        }
      );
      const data = await response.json();
      return data.result.data?.pointsAwarded || 0;
    } catch (error) {
      console.error('Award achievement points error:', error);
      return 0;
    }
  }

  /**
   * Get referral code
   */
  async getReferralCode(): Promise<string> {
    try {
      const response = await fetch(`${this.apiUrl}/points.getReferralCode`);
      const data = await response.json();
      return data.result.data?.code || '';
    } catch (error) {
      console.error('Get referral code error:', error);
      return '';
    }
  }

  /**
   * Get referral stats
   */
  async getReferralStats(): Promise<{
    totalReferrals: number;
    completedReferrals: number;
    pointsEarned: number;
  }> {
    try {
      const response = await fetch(`${this.apiUrl}/points.getReferralStats`);
      const data = await response.json();
      return data.result.data || {
        totalReferrals: 0,
        completedReferrals: 0,
        pointsEarned: 0,
      };
    } catch (error) {
      console.error('Get referral stats error:', error);
      return {
        totalReferrals: 0,
        completedReferrals: 0,
        pointsEarned: 0,
      };
    }
  }

  /**
   * Get referral history
   */
  async getReferralHistory(limit: number = 50): Promise<Referral[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/points.getReferralHistory?input=${encodeURIComponent(
          JSON.stringify({ limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get referral history error:', error);
      return [];
    }
  }

  /**
   * Get available rewards
   */
  async getAvailableRewards(): Promise<Reward[]> {
    try {
      const response = await fetch(`${this.apiUrl}/points.getAvailableRewards`);
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get available rewards error:', error);
      return [];
    }
  }

  /**
   * Redeem reward
   */
  async redeemReward(rewardId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/points.redeemReward`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rewardId }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Redeem reward error:', error);
      return false;
    }
  }

  /**
   * Get points history
   */
  async getPointsHistory(limit: number = 50): Promise<PointsTransaction[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/points.getPointsHistory?input=${encodeURIComponent(
          JSON.stringify({ limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get points history error:', error);
      return [];
    }
  }

  /**
   * Get leaderboard
   */
  async getLeaderboard(limit: number = 100): Promise<
    Array<{
      rank: number;
      username: string;
      points: number;
      avatar: string;
    }>
  > {
    try {
      const response = await fetch(
        `${this.apiUrl}/points.getLeaderboard?input=${encodeURIComponent(
          JSON.stringify({ limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get leaderboard error:', error);
      return [];
    }
  }

  /**
   * Get user rank
   */
  async getUserRank(): Promise<number> {
    try {
      const response = await fetch(`${this.apiUrl}/points.getUserRank`);
      const data = await response.json();
      return data.result.data?.rank || 0;
    } catch (error) {
      console.error('Get user rank error:', error);
      return 0;
    }
  }

  /**
   * Check if user can afford reward
   */
  canAffordReward(userPoints: number, rewardCost: number): boolean {
    return userPoints >= rewardCost;
  }

  /**
   * Calculate points needed for next achievement
   */
  getPointsNeededForAchievement(
    achievements: Achievement[],
    currentPoints: number
  ): number {
    const nextAchievement = achievements.find(
      (a) => !a.isUnlocked && a.pointsReward > currentPoints
    );
    return nextAchievement ? nextAchievement.pointsReward - currentPoints : 0;
  }
}

// Export singleton instance
export const pointsService = new PointsService();

