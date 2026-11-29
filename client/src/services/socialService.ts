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
 * Streama - Social Service
 * 
 * Manages social features including friend activity, group listening,
 * and social sharing functionality.
 * 
 * @module services/socialService
 */

export interface Friend {
  id: string;
  username: string;
  avatar: string;
  status: 'online' | 'offline' | 'listening';
  lastSeen: Date;
  currentSong?: {
    title: string;
    artist: string;
    coverUrl: string;
  };
}

export interface FriendActivity {
  id: string;
  friendId: string;
  friendName: string;
  activityType: 'song_played' | 'playlist_created' | 'song_liked' | 'shared';
  details: {
    songTitle?: string;
    artistName?: string;
    playlistName?: string;
  };
  timestamp: Date;
}

export interface StreamingGroup {
  id: string;
  name: string;
  description: string;
  members: Friend[];
  currentlyListening: Friend[];
  sharedPlaylist?: {
    id: string;
    name: string;
    songCount: number;
  };
  createdAt: Date;
  isPublic: boolean;
}

export interface SharedPlaylist {
  id: string;
  name: string;
  description: string;
  songs: Array<{
    id: string;
    title: string;
    artist: string;
    duration: number;
  }>;
  sharedBy: {
    id: string;
    username: string;
    avatar: string;
  };
  sharedWith: Friend[];
  sharedAt: Date;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  messageType: 'text' | 'song_recommendation' | 'playlist_share';
  attachmentData?: {
    songId?: string;
    playlistId?: string;
  };
  timestamp: Date;
  isRead: boolean;
}

class SocialService {
  private apiUrl = '/api/trpc';
  private listeners: Set<(activity: FriendActivity[]) => void> = new Set();

  /**
   * Get list of friends
   */
  async getFriends(): Promise<Friend[]> {
    try {
      const response = await fetch(`${this.apiUrl}/social.getFriends`);
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get friends error:', error);
      return [];
    }
  }

  /**
   * Get online friends
   */
  async getOnlineFriends(): Promise<Friend[]> {
    const friends = await this.getFriends();
    return friends.filter((f) => f.status !== 'offline');
  }

  /**
   * Get friend activity feed
   */
  async getFriendActivity(limit: number = 50): Promise<FriendActivity[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/social.getFriendActivity?input=${encodeURIComponent(
          JSON.stringify({ limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get friend activity error:', error);
      return [];
    }
  }

  /**
   * Send friend request
   */
  async sendFriendRequest(userId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/social.sendFriendRequest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Send friend request error:', error);
      return false;
    }
  }

  /**
   * Accept friend request
   */
  async acceptFriendRequest(userId: string): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiUrl}/social.acceptFriendRequest`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId }),
        }
      );
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Accept friend request error:', error);
      return false;
    }
  }

  /**
   * Create streaming group
   */
  async createStreamingGroup(
    name: string,
    description: string,
    isPublic: boolean = false
  ): Promise<StreamingGroup | null> {
    try {
      const response = await fetch(`${this.apiUrl}/social.createStreamingGroup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, isPublic }),
      });
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Create streaming group error:', error);
      return null;
    }
  }

  /**
   * Join streaming group
   */
  async joinStreamingGroup(groupId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/social.joinStreamingGroup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Join streaming group error:', error);
      return false;
    }
  }

  /**
   * Share playlist with friends
   */
  async sharePlaylist(
    playlistId: string,
    friendIds: string[]
  ): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/social.sharePlaylist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playlistId, friendIds }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Share playlist error:', error);
      return false;
    }
  }

  /**
   * Send direct message
   */
  async sendDirectMessage(
    recipientId: string,
    content: string,
    messageType: 'text' | 'song_recommendation' | 'playlist_share' = 'text',
    attachmentData?: any
  ): Promise<DirectMessage | null> {
    try {
      const response = await fetch(`${this.apiUrl}/social.sendDirectMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId,
          content,
          messageType,
          attachmentData,
        }),
      });
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Send direct message error:', error);
      return null;
    }
  }

  /**
   * Get direct messages with a friend
   */
  async getDirectMessages(friendId: string, limit: number = 50): Promise<DirectMessage[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/social.getDirectMessages?input=${encodeURIComponent(
          JSON.stringify({ friendId, limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get direct messages error:', error);
      return [];
    }
  }

  /**
   * Subscribe to friend activity updates
   */
  subscribeToActivity(
    listener: (activity: FriendActivity[]) => void
  ): () => void {
    this.listeners.add(listener);
    // Poll for updates every 5 seconds
    const interval = setInterval(async () => {
      const activity = await this.getFriendActivity();
      listener(activity);
    }, 5000);

    return () => {
      this.listeners.delete(listener);
      clearInterval(interval);
    };
  }

  /**
   * Recommend song to friend
   */
  async recommendSong(friendId: string, songId: string): Promise<boolean> {
    return this.sendDirectMessage(
      friendId,
      `Check out this song!`,
      'song_recommendation',
      { songId }
    ).then((msg) => msg !== null);
  }

  /**
   * Recommend playlist to friend
   */
  async recommendPlaylist(friendId: string, playlistId: string): Promise<boolean> {
    return this.sendDirectMessage(
      friendId,
      `Check out this playlist!`,
      'playlist_share',
      { playlistId }
    ).then((msg) => msg !== null);
  }
}

// Export singleton instance
export const socialService = new SocialService();

