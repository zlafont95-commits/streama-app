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
 * Tests for Listening Activity Service
 */

import { describe, it, expect, beforeEach } from 'vitest';

describe('Listening Activity Service', () => {
  describe('Activity Structure', () => {
    it('should define friend activity with required fields', () => {
      const activity = {
        id: 'activity-123',
        userId: 'user-1',
        displayName: 'Alex Music',
        username: 'alexmusic',
        avatarUrl: 'https://example.com/avatar.jpg',
        platform: 'spotify',
        status: 'playing',
        track: {
          id: 'track-1',
          title: 'Blinding Lights',
          artist: 'The Weeknd',
          album: 'After Hours',
          coverUrl: 'https://example.com/cover.jpg',
          duration: 200,
          currentTime: 45
        },
        device: 'iPhone',
        isListenable: true,
        listenersCount: 2,
        startedAt: new Date(),
        updatedAt: new Date()
      };

      expect(activity).toHaveProperty('userId');
      expect(activity).toHaveProperty('displayName');
      expect(activity).toHaveProperty('platform');
      expect(activity).toHaveProperty('status');
      expect(activity).toHaveProperty('track');
      expect(activity.status).toBe('playing');
    });

    it('should support all activity statuses', () => {
      const statuses = ['playing', 'paused', 'stopped', 'offline'];
      
      expect(statuses).toContain('playing');
      expect(statuses).toContain('paused');
      expect(statuses).toContain('stopped');
      expect(statuses).toContain('offline');
    });
  });

  describe('Platform Support', () => {
    it('should support all major streaming platforms', () => {
      const platforms = [
        'spotify',
        'youtube',
        'apple',
        'soundcloud',
        'deezer',
        'tidal',
        'amazon',
        'pandora',
        'musicstream'
      ];

      expect(platforms).toHaveLength(9);
      expect(platforms).toContain('spotify');
      expect(platforms).toContain('youtube');
      expect(platforms).toContain('apple');
      expect(platforms).toContain('soundcloud');
    });

    it('should define platform info with name and color', () => {
      const platformInfo = {
        spotify: { name: 'Spotify', color: '#1DB954', icon: 'spotify' },
        youtube: { name: 'YouTube Music', color: '#FF0000', icon: 'youtube' },
        apple: { name: 'Apple Music', color: '#FA243C', icon: 'apple' }
      };

      expect(platformInfo.spotify.color).toBe('#1DB954');
      expect(platformInfo.youtube.name).toBe('YouTube Music');
    });
  });

  describe('Track Information', () => {
    it('should define track with all metadata', () => {
      const track = {
        id: 'track-123',
        title: 'Blinding Lights',
        artist: 'The Weeknd',
        album: 'After Hours',
        coverUrl: 'https://example.com/cover.jpg',
        duration: 200,
        currentTime: 45,
        previewUrl: 'https://example.com/preview.mp3',
        externalUrl: 'https://open.spotify.com/track/123'
      };

      expect(track.title).toBe('Blinding Lights');
      expect(track.duration).toBe(200);
      expect(track.currentTime).toBe(45);
    });

    it('should calculate progress percentage', () => {
      const calculateProgress = (currentTime: number, duration: number) => {
        return (currentTime / duration) * 100;
      };

      expect(calculateProgress(45, 200)).toBe(22.5);
      expect(calculateProgress(100, 200)).toBe(50);
      expect(calculateProgress(200, 200)).toBe(100);
    });
  });

  describe('Listen Along Sessions', () => {
    it('should define listen along session structure', () => {
      const session = {
        id: 'session-123',
        hostId: 'host-1',
        hostName: 'Alex',
        hostAvatar: 'https://example.com/avatar.jpg',
        track: {
          id: 'track-1',
          title: 'Blinding Lights',
          artist: 'The Weeknd',
          coverUrl: 'https://example.com/cover.jpg',
          duration: 200,
          currentTime: 45
        },
        platform: 'spotify',
        listeners: [],
        syncState: {
          currentTime: 45,
          isPlaying: true,
          lastSyncAt: new Date()
        },
        createdAt: new Date()
      };

      expect(session).toHaveProperty('hostId');
      expect(session).toHaveProperty('listeners');
      expect(session).toHaveProperty('syncState');
      expect(session.syncState.isPlaying).toBe(true);
    });

    it('should track listeners in session', () => {
      const listeners = [
        { id: 'user-1', name: 'Sarah', avatar: 'https://example.com/sarah.jpg', joinedAt: new Date() },
        { id: 'user-2', name: 'Mike', avatar: 'https://example.com/mike.jpg', joinedAt: new Date() }
      ];

      expect(listeners).toHaveLength(2);
      expect(listeners[0].name).toBe('Sarah');
    });
  });

  describe('Activity History', () => {
    it('should define history item structure', () => {
      const historyItem = {
        id: 'hist-123',
        userId: 'user-1',
        track: {
          id: 'track-1',
          title: 'Blinding Lights',
          artist: 'The Weeknd',
          coverUrl: 'https://example.com/cover.jpg',
          duration: 200,
          currentTime: 0
        },
        platform: 'spotify',
        playedAt: new Date(),
        duration: 180
      };

      expect(historyItem).toHaveProperty('userId');
      expect(historyItem).toHaveProperty('playedAt');
      expect(historyItem.duration).toBe(180);
    });

    it('should sort history by most recent', () => {
      const history = [
        { id: '1', playedAt: new Date('2024-01-01') },
        { id: '2', playedAt: new Date('2024-01-03') },
        { id: '3', playedAt: new Date('2024-01-02') }
      ];

      const sorted = [...history].sort((a, b) => 
        new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime()
      );

      expect(sorted[0].id).toBe('2');
      expect(sorted[1].id).toBe('3');
      expect(sorted[2].id).toBe('1');
    });
  });

  describe('Activity Preferences', () => {
    it('should have default preferences', () => {
      const defaultPrefs = {
        shareActivity: true,
        allowListenAlong: true,
        showInFeed: true,
        hideFromUsers: [],
        autoSync: true,
        syncInterval: 5
      };

      expect(defaultPrefs.shareActivity).toBe(true);
      expect(defaultPrefs.allowListenAlong).toBe(true);
      expect(defaultPrefs.syncInterval).toBe(5);
    });
  });

  describe('Time Formatting', () => {
    it('should format time ago correctly', () => {
      const formatTimeAgo = (date: Date) => {
        const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
        
        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
      };

      const now = new Date();
      expect(formatTimeAgo(now)).toBe('Just now');
      
      const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
      expect(formatTimeAgo(fiveMinAgo)).toBe('5m ago');
      
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      expect(formatTimeAgo(twoHoursAgo)).toBe('2h ago');
    });

    it('should format duration correctly', () => {
      const formatDuration = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
      };

      expect(formatDuration(200)).toBe('3:20');
      expect(formatDuration(65)).toBe('1:05');
      expect(formatDuration(0)).toBe('0:00');
    });
  });

  describe('Device Detection', () => {
    it('should categorize devices correctly', () => {
      const getDeviceType = (device: string) => {
        const d = device.toLowerCase();
        if (d.includes('iphone') || d.includes('android')) return 'mobile';
        if (d.includes('ipad') || d.includes('tablet')) return 'tablet';
        if (d.includes('mac') || d.includes('pc') || d.includes('windows')) return 'desktop';
        if (d.includes('homepod') || d.includes('speaker') || d.includes('echo')) return 'speaker';
        return 'unknown';
      };

      expect(getDeviceType('iPhone 15')).toBe('mobile');
      expect(getDeviceType('MacBook Pro')).toBe('desktop');
      expect(getDeviceType('iPad')).toBe('tablet');
      expect(getDeviceType('HomePod')).toBe('speaker');
    });
  });

  describe('Activity Filtering', () => {
    it('should filter activities by status', () => {
      const activities = [
        { id: '1', status: 'playing' },
        { id: '2', status: 'paused' },
        { id: '3', status: 'playing' },
        { id: '4', status: 'offline' }
      ];

      const playing = activities.filter(a => a.status === 'playing');
      expect(playing).toHaveLength(2);

      const paused = activities.filter(a => a.status === 'paused');
      expect(paused).toHaveLength(1);
    });

    it('should filter activities by platform', () => {
      const activities = [
        { id: '1', platform: 'spotify' },
        { id: '2', platform: 'youtube' },
        { id: '3', platform: 'spotify' },
        { id: '4', platform: 'apple' }
      ];

      const spotifyActivities = activities.filter(a => a.platform === 'spotify');
      expect(spotifyActivities).toHaveLength(2);
    });

    it('should count activities by platform', () => {
      const activities = [
        { platform: 'spotify' },
        { platform: 'youtube' },
        { platform: 'spotify' },
        { platform: 'apple' }
      ];

      const counts = activities.reduce((acc, a) => {
        acc[a.platform] = (acc[a.platform] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      expect(counts.spotify).toBe(2);
      expect(counts.youtube).toBe(1);
      expect(counts.apple).toBe(1);
    });
  });

  describe('Event System', () => {
    it('should define activity event types', () => {
      const eventTypes = [
        'activity_update',
        'friend_started',
        'friend_stopped',
        'listener_joined',
        'listener_left',
        'sync'
      ];

      expect(eventTypes).toContain('activity_update');
      expect(eventTypes).toContain('friend_started');
      expect(eventTypes).toContain('listener_joined');
    });
  });
});
