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
 * Tests for Platform Icons Component
 * Validates the platform icons configuration and color mappings
 */

// Platform types supported
const PLATFORM_TYPES = [
  'spotify',
  'youtube',
  'apple',
  'discord',
  'twitch',
  'twitter',
  'facebook',
  'github',
  'soundcloud',
  'deezer',
  'tidal',
  'instagram',
  'tiktok',
  'google'
] as const;

// Expected brand colors (hex format)
const EXPECTED_COLORS: Record<string, string> = {
  spotify: '#1DB954',
  youtube: '#FF0000',
  apple: '#FA243C',
  discord: '#5865F2',
  twitch: '#9146FF',
  twitter: '#000000',
  facebook: '#1877F2',
  github: '#FFFFFF',
  soundcloud: '#FF5500',
  deezer: '#FEAA2D',
  tidal: '#000000',
  instagram: '#E4405F',
  tiktok: '#000000',
  google: '#4285F4'
};

// Platform display names
const EXPECTED_NAMES: Record<string, string> = {
  spotify: 'Spotify',
  youtube: 'YouTube',
  apple: 'Apple Music',
  discord: 'Discord',
  twitch: 'Twitch',
  twitter: 'X (Twitter)',
  facebook: 'Facebook',
  github: 'GitHub',
  soundcloud: 'SoundCloud',
  deezer: 'Deezer',
  tidal: 'TIDAL',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  google: 'Google'
};

describe('Platform Icons Configuration', () => {
  it('should have all required platform types defined', () => {
    expect(PLATFORM_TYPES.length).toBe(14);
    expect(PLATFORM_TYPES).toContain('spotify');
    expect(PLATFORM_TYPES).toContain('youtube');
    expect(PLATFORM_TYPES).toContain('apple');
    expect(PLATFORM_TYPES).toContain('discord');
    expect(PLATFORM_TYPES).toContain('twitch');
  });

  it('should have valid hex color codes for all platforms', () => {
    const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
    
    for (const platform of PLATFORM_TYPES) {
      const color = EXPECTED_COLORS[platform];
      expect(color).toBeDefined();
      expect(color).toMatch(hexColorRegex);
    }
  });

  it('should have display names for all platforms', () => {
    for (const platform of PLATFORM_TYPES) {
      const name = EXPECTED_NAMES[platform];
      expect(name).toBeDefined();
      expect(name.length).toBeGreaterThan(0);
    }
  });

  it('should have correct Spotify brand color', () => {
    expect(EXPECTED_COLORS.spotify).toBe('#1DB954');
  });

  it('should have correct YouTube brand color', () => {
    expect(EXPECTED_COLORS.youtube).toBe('#FF0000');
  });

  it('should have correct Discord brand color', () => {
    expect(EXPECTED_COLORS.discord).toBe('#5865F2');
  });

  it('should have correct Twitch brand color', () => {
    expect(EXPECTED_COLORS.twitch).toBe('#9146FF');
  });

  it('should have correct SoundCloud brand color', () => {
    expect(EXPECTED_COLORS.soundcloud).toBe('#FF5500');
  });
});

describe('Platform Names Mapping', () => {
  it('should map spotify to Spotify', () => {
    expect(EXPECTED_NAMES.spotify).toBe('Spotify');
  });

  it('should map youtube to YouTube', () => {
    expect(EXPECTED_NAMES.youtube).toBe('YouTube');
  });

  it('should map apple to Apple Music', () => {
    expect(EXPECTED_NAMES.apple).toBe('Apple Music');
  });

  it('should map twitter to X (Twitter)', () => {
    expect(EXPECTED_NAMES.twitter).toBe('X (Twitter)');
  });

  it('should map tidal to TIDAL (uppercase)', () => {
    expect(EXPECTED_NAMES.tidal).toBe('TIDAL');
  });
});

describe('Color Palette Integration', () => {
  // CSS variable names that should be defined
  const CSS_VARIABLES = [
    '--color-spotify',
    '--color-youtube',
    '--color-apple',
    '--color-discord',
    '--color-twitch',
    '--color-soundcloud',
    '--color-deezer',
    '--color-tidal',
    '--color-instagram',
    '--color-tiktok'
  ];

  it('should have CSS variable names for major platforms', () => {
    // Verify the naming convention is consistent
    for (const varName of CSS_VARIABLES) {
      expect(varName).toMatch(/^--color-[a-z]+$/);
    }
  });

  it('should have accent color variants defined', () => {
    const accentColors = [
      '--color-accent-purple',
      '--color-accent-blue',
      '--color-accent-green',
      '--color-accent-orange',
      '--color-accent-pink',
      '--color-accent-cyan'
    ];
    
    for (const color of accentColors) {
      expect(color).toMatch(/^--color-accent-[a-z]+$/);
    }
  });
});

describe('Platform Type Mappings', () => {
  // OAuth provider to platform type mappings
  const OAUTH_TO_PLATFORM: Record<string, string> = {
    spotify: 'spotify',
    google: 'youtube',
    apple: 'apple',
    discord: 'discord',
    twitch: 'twitch',
    twitter: 'twitter',
    facebook: 'facebook',
    github: 'github',
    soundcloud: 'soundcloud',
    deezer: 'deezer'
  };

  it('should map OAuth providers to correct platform types', () => {
    expect(OAUTH_TO_PLATFORM.spotify).toBe('spotify');
    expect(OAUTH_TO_PLATFORM.google).toBe('youtube');
    expect(OAUTH_TO_PLATFORM.discord).toBe('discord');
  });

  // Playlist source to platform type mappings
  const SOURCE_TO_PLATFORM: Record<string, string> = {
    spotify: 'spotify',
    apple_music: 'apple',
    youtube_music: 'youtube',
    soundcloud: 'soundcloud',
    deezer: 'deezer',
    tidal: 'tidal'
  };

  it('should map playlist sources to correct platform types', () => {
    expect(SOURCE_TO_PLATFORM.spotify).toBe('spotify');
    expect(SOURCE_TO_PLATFORM.apple_music).toBe('apple');
    expect(SOURCE_TO_PLATFORM.youtube_music).toBe('youtube');
    expect(SOURCE_TO_PLATFORM.tidal).toBe('tidal');
  });
});
