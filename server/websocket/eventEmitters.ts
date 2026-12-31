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
 * Last Updated: April 18, 2026
 */

import { EventEmitter } from 'events';
import { getWebSocketManager } from './wsServer';

/**
 * Real-time event emitter for notification updates
 */
export class NotificationEventEmitter extends EventEmitter {
  /**
   * Emit notification to specific user
   */
  public emitNotification(userId: number, notification: any) {
    const wsManager = getWebSocketManager();
    if (wsManager) {
      wsManager.broadcast(`notifications:${userId}`, notification);
    }

    this.emit('notification', { userId, notification });
  }

  /**
   * Emit bulk notification to multiple users
   */
  public emitBulkNotification(userIds: number[], notification: any) {
    const wsManager = getWebSocketManager();
    if (wsManager) {
      userIds.forEach((userId) => {
        wsManager!.broadcast(`notifications:${userId}`, notification);
      });
    }

    this.emit('bulk-notification', { userIds, notification });
  }

  /**
   * Emit broadcast notification to all users
   */
  public emitBroadcastNotification(notification: any) {
    const wsManager = getWebSocketManager();
    if (wsManager) {
      wsManager.broadcast('notifications:all', notification);
    }

    this.emit('broadcast-notification', notification);
  }
}

/**
 * Real-time event emitter for activity updates
 */
export class ActivityEventEmitter extends EventEmitter {
  /**
   * Emit user activity update
   */
  public emitUserActivity(userId: number, activity: any) {
    const wsManager = getWebSocketManager();
    if (wsManager) {
      wsManager.broadcast(`activity:${userId}`, activity);
    }

    this.emit('activity', { userId, activity });
  }

  /**
   * Emit social feed update
   */
  public emitFeedUpdate(feedId: string, update: any) {
    const wsManager = getWebSocketManager();
    if (wsManager) {
      wsManager.broadcast(`feed:${feedId}`, update);
    }

    this.emit('feed-update', { feedId, update });
  }
}

/**
 * Real-time event emitter for presence updates
 */
export class PresenceEventEmitter extends EventEmitter {
  /**
   * Emit user online status to in-process listeners only.
   *
   * Public presence updates are consent-scoped invalidations emitted by the
   * presence router. This legacy emitter has no visibility context, so it must
   * not publish a user's ID or status on the public presence channel.
   */
  public emitUserOnline(userId: number, status: 'online' | 'offline' | 'idle') {
    this.emit('presence', { userId, status });
  }

  /**
   * Emit user typing indicator
   */
  public emitUserTyping(userId: number, conversationId: string) {
    const wsManager = getWebSocketManager();
    if (wsManager) {
      wsManager.broadcast(`typing:${conversationId}`, { userId });
    }

    this.emit('typing', { userId, conversationId });
  }
}

/**
 * Real-time event emitter for achievement updates
 */
export class AchievementEventEmitter extends EventEmitter {
  /**
   * Emit achievement unlocked
   */
  public emitAchievementUnlocked(userId: number, achievement: any) {
    const wsManager = getWebSocketManager();
    if (wsManager) {
      wsManager.broadcast(`achievements:${userId}`, achievement);
    }

    this.emit('achievement-unlocked', { userId, achievement });
  }
}

/**
 * Real-time event emitter for payment updates
 */
export class PaymentEventEmitter extends EventEmitter {
  /**
   * Emit payment completed
   */
  public emitPaymentCompleted(userId: number, payment: any) {
    const wsManager = getWebSocketManager();
    if (wsManager) {
      wsManager.broadcast(`payments:${userId}`, payment);
    }

    this.emit('payment-completed', { userId, payment });
  }

  /**
   * Emit subscription updated
   */
  public emitSubscriptionUpdated(userId: number, subscription: any) {
    const wsManager = getWebSocketManager();
    if (wsManager) {
      wsManager.broadcast(`subscriptions:${userId}`, subscription);
    }

    this.emit('subscription-updated', { userId, subscription });
  }
}

// Global event emitter instances
let notificationEmitter: NotificationEventEmitter | null = null;
let activityEmitter: ActivityEventEmitter | null = null;
let presenceEmitter: PresenceEventEmitter | null = null;
let achievementEmitter: AchievementEventEmitter | null = null;
let paymentEmitter: PaymentEventEmitter | null = null;

/**
 * Initialize all event emitters
 */
export function initializeEventEmitters() {
  notificationEmitter = new NotificationEventEmitter();
  activityEmitter = new ActivityEventEmitter();
  presenceEmitter = new PresenceEventEmitter();
  achievementEmitter = new AchievementEventEmitter();
  paymentEmitter = new PaymentEventEmitter();

  console.log('[EventEmitters] All emitters initialized');
}

/**
 * Get notification event emitter
 */
export function getNotificationEmitter(): NotificationEventEmitter | null {
  return notificationEmitter;
}

/**
 * Get activity event emitter
 */
export function getActivityEmitter(): ActivityEventEmitter | null {
  return activityEmitter;
}

/**
 * Get presence event emitter
 */
export function getPresenceEmitter(): PresenceEventEmitter | null {
  return presenceEmitter;
}

/**
 * Get achievement event emitter
 */
export function getAchievementEmitter(): AchievementEventEmitter | null {
  return achievementEmitter;
}

/**
 * Get payment event emitter
 */
export function getPaymentEmitter(): PaymentEventEmitter | null {
  return paymentEmitter;
}

/**
 * Shutdown all event emitters
 */
export function shutdownEventEmitters() {
  notificationEmitter = null;
  activityEmitter = null;
  presenceEmitter = null;
  achievementEmitter = null;
  paymentEmitter = null;

  console.log('[EventEmitters] All emitters shutdown');
}
