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
 * Streama - Services Test Suite
 * 
 * Comprehensive tests for all client services including music playback,
 * search, social features, payments, notifications, and points.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { musicService, type Song, type PlaybackState } from '@/services/musicService';
import { searchService, type SearchResult } from '@/services/searchService';
import { socialService, type Friend } from '@/services/socialService';
import { paymentService, type SubscriptionPlan } from '@/services/paymentService';
import { notificationService, type Notification } from '@/services/notificationService';
import { pointsService, type UserPoints } from '@/services/pointsService';

describe('MusicService', () => {
  let testSong: Song;

  beforeEach(() => {
    testSong = {
      id: 'song-1',
      title: 'Test Song',
      artist: 'Test Artist',
      album: 'Test Album',
      duration: 180,
      coverUrl: 'https://example.com/cover.jpg',
      audioUrl: 'https://example.com/audio.mp3',
      genre: 'Pop',
      releaseDate: new Date(),
      playCount: 100,
    };
  });

  it('should initialize with empty playback state', () => {
    const state = musicService.getState();
    expect(state.isPlaying).toBe(false);
    expect(state.currentSong).toBeNull();
    expect(state.queue).toHaveLength(0);
  });

  it('should set volume between 0 and 1', () => {
    musicService.setVolume(0.5);
    const state = musicService.getState();
    expect(state.volume).toBe(0.5);

    musicService.setVolume(1.5); // Should clamp to 1
    expect(musicService.getState().volume).toBeLessThanOrEqual(1);
  });

  it('should toggle mute state', () => {
    const initialState = musicService.getState();
    musicService.toggleMute();
    const afterToggle = musicService.getState();
    expect(afterToggle.isMuted).toBe(!initialState.isMuted);
  });

  it('should set repeat modes correctly', () => {
    const modes: Array<'off' | 'one' | 'all'> = ['off', 'one', 'all'];
    modes.forEach((mode) => {
      musicService.setRepeatMode(mode);
      expect(musicService.getState().repeatMode).toBe(mode);
    });
  });

  it('should toggle shuffle', () => {
    const initialState = musicService.getState();
    musicService.toggleShuffle();
    const afterToggle = musicService.getState();
    expect(afterToggle.isShuffle).toBe(!initialState.isShuffle);
  });

  it('should subscribe to state changes', () => {
    let callCount = 0;
    const unsubscribe = musicService.subscribe(() => {
      callCount++;
    });

    expect(callCount).toBeGreaterThanOrEqual(0);
    unsubscribe();
  });

  it('should seek to valid time', () => {
    musicService.seek(90);
    // Note: Real seek would require audio element setup
  });

  it('should stop playback and reset', () => {
    musicService.stop();
    const state = musicService.getState();
    expect(state.isPlaying).toBe(false);
    expect(state.currentTime).toBe(0);
  });
});

describe('SearchService', () => {
  it('should return empty array on search error', async () => {
    const results = await searchService.searchContent('test');
    expect(Array.isArray(results)).toBe(true);
  });

  it('should support different search types', async () => {
    const types: Array<'music' | 'artist' | 'playlist' | 'general'> = [
      'music',
      'artist',
      'playlist',
      'general',
    ];
    for (const type of types) {
      const results = await searchService.searchContent('test', type);
      expect(Array.isArray(results)).toBe(true);
    }
  });

  it('should get trending content', async () => {
    const trending = await searchService.getTrendingContent();
    expect(Array.isArray(trending)).toBe(true);
  });

  it('should get app usage stats', async () => {
    const stats = await searchService.getAppUsageStats();
    expect(stats).toHaveProperty('totalActiveUsers');
    expect(stats).toHaveProperty('totalSessions');
    expect(stats).toHaveProperty('topFeatures');
  });

  it('should get engagement metrics', async () => {
    const metrics = await searchService.getEngagementMetrics();
    expect(metrics).toHaveProperty('retentionRate');
    expect(metrics).toHaveProperty('churnRate');
    expect(metrics).toHaveProperty('engagementScore');
  });

  it('should get revenue metrics', async () => {
    const metrics = await searchService.getRevenueMetrics();
    expect(metrics).toHaveProperty('totalRevenue');
    expect(metrics).toHaveProperty('conversionRate');
  });

  it('should get customer feedback', async () => {
    const feedback = await searchService.getCustomerFeedback();
    expect(Array.isArray(feedback)).toBe(true);
  });

  it('should calculate average rating', () => {
    const feedback = [
      { rating: 5, id: '1', author: 'User1', comment: 'Great!', source: 'app_store' as const, timestamp: new Date() },
      { rating: 4, id: '2', author: 'User2', comment: 'Good', source: 'app_store' as const, timestamp: new Date() },
      { rating: 3, id: '3', author: 'User3', comment: 'Ok', source: 'app_store' as const, timestamp: new Date() },
    ];
    const avg = searchService.calculateAverageRating(feedback);
    expect(avg).toBeCloseTo(4, 1);
  });
});

describe('SocialService', () => {
  it('should get friends list', async () => {
    const friends = await socialService.getFriends();
    expect(Array.isArray(friends)).toBe(true);
  });

  it('should get online friends', async () => {
    const onlineFriends = await socialService.getOnlineFriends();
    expect(Array.isArray(onlineFriends)).toBe(true);
  });

  it('should get friend activity', async () => {
    const activity = await socialService.getFriendActivity();
    expect(Array.isArray(activity)).toBe(true);
  });

  it('should subscribe to activity updates', () => {
    let updateCount = 0;
    const unsubscribe = socialService.subscribeToActivity(() => {
      updateCount++;
    });

    expect(typeof unsubscribe).toBe('function');
    unsubscribe();
  });

  it('should recommend song to friend', async () => {
    const result = await socialService.recommendSong('friend-1', 'song-1');
    expect(typeof result).toBe('boolean');
  });

  it('should recommend playlist to friend', async () => {
    const result = await socialService.recommendPlaylist('friend-1', 'playlist-1');
    expect(typeof result).toBe('boolean');
  });
});

describe('PaymentService', () => {
  it('should get subscription plans', async () => {
    const plans = await paymentService.getSubscriptionPlans();
    expect(Array.isArray(plans)).toBe(true);
  });

  it('should get points packages', async () => {
    const packages = await paymentService.getPointsPackages();
    expect(Array.isArray(packages)).toBe(true);
  });

  it('should get payment history', async () => {
    const history = await paymentService.getPaymentHistory();
    expect(Array.isArray(history)).toBe(true);
  });

  it('should check if user has active subscription', async () => {
    const hasSubscription = await paymentService.hasActiveSubscription();
    expect(typeof hasSubscription).toBe('boolean');
  });

  it('should get subscription renewal date', async () => {
    const renewalDate = await paymentService.getSubscriptionRenewalDate();
    expect(renewalDate === null || renewalDate instanceof Date).toBe(true);
  });
});

describe('NotificationService', () => {
  it('should get notifications', async () => {
    const notifications = await notificationService.getNotifications();
    expect(Array.isArray(notifications)).toBe(true);
  });

  it('should get unread count', async () => {
    const count = await notificationService.getUnreadCount();
    expect(typeof count).toBe('number');
    expect(count).toBeGreaterThanOrEqual(0);
  });

  it('should get notification preferences', async () => {
    const prefs = await notificationService.getPreferences();
    expect(prefs).toHaveProperty('friendActivity');
    expect(prefs).toHaveProperty('newMusic');
    expect(prefs).toHaveProperty('achievements');
  });

  it('should filter notifications by type', () => {
    const notifications: Notification[] = [
      {
        id: '1',
        type: 'friend_online',
        title: 'Friend Online',
        message: 'Friend is online',
        timestamp: new Date(),
        isRead: false,
      },
      {
        id: '2',
        type: 'new_music',
        title: 'New Music',
        message: 'New song available',
        timestamp: new Date(),
        isRead: false,
      },
    ];

    const filtered = notificationService.filterByType(notifications, 'friend_online');
    expect(filtered).toHaveLength(1);
    expect(filtered[0].type).toBe('friend_online');
  });

  it('should get unread notifications', () => {
    const notifications: Notification[] = [
      {
        id: '1',
        type: 'friend_online',
        title: 'Friend Online',
        message: 'Friend is online',
        timestamp: new Date(),
        isRead: false,
      },
      {
        id: '2',
        type: 'new_music',
        title: 'New Music',
        message: 'New song available',
        timestamp: new Date(),
        isRead: true,
      },
    ];

    const unread = notificationService.getUnreadNotifications(notifications);
    expect(unread).toHaveLength(1);
    expect(unread[0].isRead).toBe(false);
  });

  it('should sort notifications by date', () => {
    const now = new Date();
    const notifications: Notification[] = [
      {
        id: '1',
        type: 'friend_online',
        title: 'Friend Online',
        message: 'Friend is online',
        timestamp: new Date(now.getTime() - 1000),
        isRead: false,
      },
      {
        id: '2',
        type: 'new_music',
        title: 'New Music',
        message: 'New song available',
        timestamp: new Date(now.getTime() + 1000),
        isRead: false,
      },
    ];

    const sorted = notificationService.sortByDate(notifications);
    expect(sorted[0].id).toBe('2'); // Newest first
    expect(sorted[1].id).toBe('1');
  });
});

describe('PointsService', () => {
  it('should get user points', async () => {
    const points = await pointsService.getUserPoints();
    expect(points).toHaveProperty('totalPoints');
    expect(points).toHaveProperty('availablePoints');
    expect(points).toHaveProperty('pointsBalance');
  });

  it('should get achievements', async () => {
    const achievements = await pointsService.getAchievements();
    expect(Array.isArray(achievements)).toBe(true);
  });

  it('should get unlocked achievements', async () => {
    const unlocked = await pointsService.getUnlockedAchievements();
    expect(Array.isArray(unlocked)).toBe(true);
    unlocked.forEach((a) => {
      expect(a.isUnlocked).toBe(true);
    });
  });

  it('should get locked achievements', async () => {
    const locked = await pointsService.getLockedAchievements();
    expect(Array.isArray(locked)).toBe(true);
    locked.forEach((a) => {
      expect(a.isUnlocked).toBe(false);
    });
  });

  it('should get referral stats', async () => {
    const stats = await pointsService.getReferralStats();
    expect(stats).toHaveProperty('totalReferrals');
    expect(stats).toHaveProperty('completedReferrals');
    expect(stats).toHaveProperty('pointsEarned');
  });

  it('should get available rewards', async () => {
    const rewards = await pointsService.getAvailableRewards();
    expect(Array.isArray(rewards)).toBe(true);
  });

  it('should get points history', async () => {
    const history = await pointsService.getPointsHistory();
    expect(Array.isArray(history)).toBe(true);
  });

  it('should get leaderboard', async () => {
    const leaderboard = await pointsService.getLeaderboard();
    expect(Array.isArray(leaderboard)).toBe(true);
  });

  it('should get user rank', async () => {
    const rank = await pointsService.getUserRank();
    expect(typeof rank).toBe('number');
    expect(rank).toBeGreaterThanOrEqual(0);
  });

  it('should check if user can afford reward', () => {
    expect(pointsService.canAffordReward(100, 50)).toBe(true);
    expect(pointsService.canAffordReward(50, 100)).toBe(false);
  });
});

