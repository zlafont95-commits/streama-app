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
 * Streama - Notification Service
 * 
 * Manages real-time notifications including friend activity, new music,
 * achievements, and system alerts.
 * 
 * @module services/notificationService
 */

export type NotificationType =
  | 'friend_online'
  | 'new_music'
  | 'achievement'
  | 'referral_bonus'
  | 'payment_success'
  | 'payment_failed'
  | 'subscription_expiring'
  | 'friend_request'
  | 'playlist_shared'
  | 'song_recommendation'
  | 'system_alert';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  icon?: string;
  actionUrl?: string;
  actionLabel?: string;
  timestamp: Date;
  isRead: boolean;
  data?: Record<string, any>;
}

export interface NotificationPreferences {
  friendActivity: boolean;
  newMusic: boolean;
  achievements: boolean;
  referralBonuses: boolean;
  payments: boolean;
  subscriptionAlerts: boolean;
  socialAlerts: boolean;
  systemAlerts: boolean;
  soundEnabled: boolean;
  emailNotifications: boolean;
}

class NotificationService {
  private apiUrl = '/api/trpc';
  private listeners: Set<(notification: Notification) => void> = new Set();
  private unreadCount = 0;
  private polling: NodeJS.Timeout | null = null;

  /**
   * Get all notifications
   */
  async getNotifications(limit: number = 50): Promise<Notification[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/notifications.getNotifications?input=${encodeURIComponent(
          JSON.stringify({ limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get notifications error:', error);
      return [];
    }
  }

  /**
   * Get unread notifications count
   */
  async getUnreadCount(): Promise<number> {
    try {
      const response = await fetch(
        `${this.apiUrl}/notifications.getUnreadCount`
      );
      const data = await response.json();
      return data.result.data?.count || 0;
    } catch (error) {
      console.error('Get unread count error:', error);
      return 0;
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiUrl}/notifications.markAsRead`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notificationId }),
        }
      );
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Mark as read error:', error);
      return false;
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiUrl}/notifications.markAllAsRead`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        }
      );
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Mark all as read error:', error);
      return false;
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId: string): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiUrl}/notifications.deleteNotification`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notificationId }),
        }
      );
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Delete notification error:', error);
      return false;
    }
  }

  /**
   * Clear all notifications
   */
  async clearAll(): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiUrl}/notifications.clearAll`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        }
      );
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Clear all error:', error);
      return false;
    }
  }

  /**
   * Get notification preferences
   */
  async getPreferences(): Promise<NotificationPreferences> {
    try {
      const response = await fetch(
        `${this.apiUrl}/notifications.getPreferences`
      );
      const data = await response.json();
      return data.result.data || {
        friendActivity: true,
        newMusic: true,
        achievements: true,
        referralBonuses: true,
        payments: true,
        subscriptionAlerts: true,
        socialAlerts: true,
        systemAlerts: true,
        soundEnabled: true,
        emailNotifications: true,
      };
    } catch (error) {
      console.error('Get preferences error:', error);
      return {
        friendActivity: true,
        newMusic: true,
        achievements: true,
        referralBonuses: true,
        payments: true,
        subscriptionAlerts: true,
        socialAlerts: true,
        systemAlerts: true,
        soundEnabled: true,
        emailNotifications: true,
      };
    }
  }

  /**
   * Update notification preferences
   */
  async updatePreferences(
    preferences: Partial<NotificationPreferences>
  ): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiUrl}/notifications.updatePreferences`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(preferences),
        }
      );
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Update preferences error:', error);
      return false;
    }
  }

  /**
   * Subscribe to new notifications
   */
  subscribeToNotifications(
    listener: (notification: Notification) => void
  ): () => void {
    this.listeners.add(listener);

    // Start polling if not already running
    if (!this.polling) {
      this.polling = setInterval(async () => {
        const notifications = await this.getNotifications(1);
        if (notifications.length > 0) {
          notifications.forEach((notif) => {
            if (!notif.isRead) {
              listener(notif);
            }
          });
        }
      }, 5000); // Poll every 5 seconds
    }

    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0 && this.polling) {
        clearInterval(this.polling);
        this.polling = null;
      }
    };
  }

  /**
   * Send local notification (browser notification)
   */
  async sendLocalNotification(
    title: string,
    options?: NotificationOptions
  ): Promise<void> {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, options);
    }
  }

  /**
   * Request notification permission
   */
  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  /**
   * Play notification sound
   */
  playSound(): void {
    const audio = new Audio('/sounds/notification.mp3');
    audio.play().catch((error) => {
      console.error('Error playing notification sound:', error);
    });
  }

  /**
   * Filter notifications by type
   */
  filterByType(
    notifications: Notification[],
    type: NotificationType
  ): Notification[] {
    return notifications.filter((n) => n.type === type);
  }

  /**
   * Get unread notifications
   */
  getUnreadNotifications(notifications: Notification[]): Notification[] {
    return notifications.filter((n) => !n.isRead);
  }

  /**
   * Sort notifications by date (newest first)
   */
  sortByDate(notifications: Notification[]): Notification[] {
    return [...notifications].sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    );
  }
}

// Export singleton instance
export const notificationService = new NotificationService();

