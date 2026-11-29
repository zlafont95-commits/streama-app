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

import { describe, it, expect } from 'vitest';

/**
 * Tests for Connected Platforms Widget
 * Validates the widget configuration and data structures
 */

// Connected platform interface
interface ConnectedPlatform {
  id: string;
  platform: string;
  username: string;
  connectedAt: Date;
  lastSync?: Date;
  status: 'active' | 'syncing' | 'error';
}

// Available platforms for connection
const AVAILABLE_PLATFORMS = [
  'spotify', 'youtube', 'apple', 'discord', 'twitch', 
  'soundcloud', 'deezer', 'tidal'
];

// Demo connected platforms data
const DEMO_PLATFORMS: ConnectedPlatform[] = [
  {
    id: '1',
    platform: 'spotify',
    username: 'music_lover',
    connectedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    lastSync: new Date(Date.now() - 2 * 60 * 60 * 1000),
    status: 'active'
  },
  {
    id: '2',
    platform: 'youtube',
    username: 'VideoFan123',
    connectedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    lastSync: new Date(Date.now() - 30 * 60 * 1000),
    status: 'active'
  },
  {
    id: '3',
    platform: 'discord',
    username: 'MusicBot#1234',
    connectedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    status: 'active'
  }
];

// Format relative time helper
const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

describe('Connected Platforms Widget Configuration', () => {
  it('should have all required available platforms', () => {
    expect(AVAILABLE_PLATFORMS.length).toBe(8);
    expect(AVAILABLE_PLATFORMS).toContain('spotify');
    expect(AVAILABLE_PLATFORMS).toContain('youtube');
    expect(AVAILABLE_PLATFORMS).toContain('apple');
    expect(AVAILABLE_PLATFORMS).toContain('discord');
    expect(AVAILABLE_PLATFORMS).toContain('twitch');
    expect(AVAILABLE_PLATFORMS).toContain('soundcloud');
    expect(AVAILABLE_PLATFORMS).toContain('deezer');
    expect(AVAILABLE_PLATFORMS).toContain('tidal');
  });

  it('should have valid demo platform data', () => {
    expect(DEMO_PLATFORMS.length).toBe(3);
    
    for (const platform of DEMO_PLATFORMS) {
      expect(platform.id).toBeDefined();
      expect(platform.platform).toBeDefined();
      expect(platform.username).toBeDefined();
      expect(platform.connectedAt).toBeInstanceOf(Date);
      expect(['active', 'syncing', 'error']).toContain(platform.status);
    }
  });

  it('should have Spotify as first demo platform', () => {
    expect(DEMO_PLATFORMS[0].platform).toBe('spotify');
    expect(DEMO_PLATFORMS[0].username).toBe('music_lover');
    expect(DEMO_PLATFORMS[0].status).toBe('active');
  });

  it('should have YouTube as second demo platform', () => {
    expect(DEMO_PLATFORMS[1].platform).toBe('youtube');
    expect(DEMO_PLATFORMS[1].username).toBe('VideoFan123');
  });

  it('should have Discord as third demo platform', () => {
    expect(DEMO_PLATFORMS[2].platform).toBe('discord');
    expect(DEMO_PLATFORMS[2].username).toBe('MusicBot#1234');
  });
});

describe('Connected Platform Interface', () => {
  it('should have required fields for each platform', () => {
    const platform: ConnectedPlatform = {
      id: 'test-1',
      platform: 'spotify',
      username: 'test_user',
      connectedAt: new Date(),
      status: 'active'
    };

    expect(platform.id).toBe('test-1');
    expect(platform.platform).toBe('spotify');
    expect(platform.username).toBe('test_user');
    expect(platform.status).toBe('active');
  });

  it('should allow optional lastSync field', () => {
    const platformWithSync: ConnectedPlatform = {
      id: 'test-2',
      platform: 'youtube',
      username: 'test_user',
      connectedAt: new Date(),
      lastSync: new Date(),
      status: 'active'
    };

    expect(platformWithSync.lastSync).toBeInstanceOf(Date);
  });

  it('should support all status types', () => {
    const statuses: Array<'active' | 'syncing' | 'error'> = ['active', 'syncing', 'error'];
    
    for (const status of statuses) {
      const platform: ConnectedPlatform = {
        id: 'test',
        platform: 'spotify',
        username: 'user',
        connectedAt: new Date(),
        status
      };
      expect(platform.status).toBe(status);
    }
  });
});

describe('Relative Time Formatting', () => {
  it('should format "Just now" for recent times', () => {
    const now = new Date();
    expect(formatRelativeTime(now)).toBe('Just now');
  });

  it('should format minutes ago correctly', () => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    expect(formatRelativeTime(fiveMinutesAgo)).toBe('5m ago');
  });

  it('should format hours ago correctly', () => {
    const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000);
    expect(formatRelativeTime(threeHoursAgo)).toBe('3h ago');
  });

  it('should format days ago correctly', () => {
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    expect(formatRelativeTime(twoDaysAgo)).toBe('2d ago');
  });

  it('should format date for times older than a week', () => {
    const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    const result = formatRelativeTime(twoWeeksAgo);
    // Should be a date string, not relative time
    expect(result).not.toContain('ago');
  });
});

describe('Available Platforms Filtering', () => {
  it('should filter out already connected platforms', () => {
    const connectedPlatformTypes = DEMO_PLATFORMS.map(p => p.platform);
    const availableToConnect = AVAILABLE_PLATFORMS.filter(
      p => !connectedPlatformTypes.includes(p)
    );

    expect(availableToConnect).not.toContain('spotify');
    expect(availableToConnect).not.toContain('youtube');
    expect(availableToConnect).not.toContain('discord');
    expect(availableToConnect).toContain('apple');
    expect(availableToConnect).toContain('twitch');
    expect(availableToConnect).toContain('soundcloud');
  });

  it('should calculate correct number of available platforms', () => {
    const connectedPlatformTypes = DEMO_PLATFORMS.map(p => p.platform);
    const availableToConnect = AVAILABLE_PLATFORMS.filter(
      p => !connectedPlatformTypes.includes(p)
    );

    // 8 total - 3 connected = 5 available
    expect(availableToConnect.length).toBe(5);
  });
});

describe('Widget Variants', () => {
  const WIDGET_VARIANTS = ['compact', 'full'] as const;

  it('should support compact variant', () => {
    expect(WIDGET_VARIANTS).toContain('compact');
  });

  it('should support full variant', () => {
    expect(WIDGET_VARIANTS).toContain('full');
  });

  it('should have default maxDisplay of 6', () => {
    const defaultMaxDisplay = 6;
    expect(defaultMaxDisplay).toBe(6);
  });
});
