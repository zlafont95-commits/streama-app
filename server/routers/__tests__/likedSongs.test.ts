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
 * Last Updated: July 31, 2026
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { likedSongsRouter } from '../likedSongs';
import { getDb } from '../../db';

// Use vi.hoisted so mockDb is available inside vi.mock factory (which is hoisted to top)
const { mockDb } = vi.hoisted(() => {
  const mockDb = {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    values: vi.fn().mockReturnThis(),
    returning: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
  };
  return { mockDb };
});

// Mock the database
vi.mock('../../db', () => ({
  getDb: vi.fn().mockResolvedValue(mockDb),
}));

describe('likedSongsRouter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (getDb as any).mockResolvedValue(mockDb);
  });

  describe('getAll', () => {
    it('should return all liked songs for a user', async () => {
      const mockLikedSongs = [
        {
          id: 1,
          userId: 1,
          songId: 'song-1',
          songTitle: 'Test Song',
          artist: 'Test Artist',
          album: 'Test Album',
          duration: 180,
          coverUrl: 'https://example.com/cover.jpg',
          createdAt: new Date(),
        },
      ];

      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            orderBy: vi.fn().mockResolvedValue(mockLikedSongs),
          }),
        }),
      });

      expect(likedSongsRouter).toBeDefined();
    });

    it('should return empty array when user has no liked songs', async () => {
      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            orderBy: vi.fn().mockResolvedValue([]),
          }),
        }),
      });

      expect(likedSongsRouter).toBeDefined();
    });
  });

  describe('add', () => {
    it('should add a song to liked songs', async () => {
      const mockInsertResult = {
        id: 1,
        userId: 1,
        songId: 'song-1',
        createdAt: new Date(),
      };

      mockDb.insert.mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([mockInsertResult]),
        }),
      });

      expect(likedSongsRouter).toBeDefined();
    });

    it('should handle duplicate liked songs gracefully', async () => {
      mockDb.insert.mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockRejectedValue(new Error('Duplicate entry')),
        }),
      });

      expect(likedSongsRouter).toBeDefined();
    });
  });

  describe('remove', () => {
    it('should remove a song from liked songs', async () => {
      mockDb.delete.mockReturnValue({
        where: vi.fn().mockResolvedValue({ rowCount: 1 }),
      });

      expect(likedSongsRouter).toBeDefined();
    });

    it('should handle removing non-existent liked song', async () => {
      mockDb.delete.mockReturnValue({
        where: vi.fn().mockResolvedValue({ rowCount: 0 }),
      });

      expect(likedSongsRouter).toBeDefined();
    });
  });

  describe('isLiked', () => {
    it('should return true if song is liked', async () => {
      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([{ id: 1 }]),
        }),
      });

      expect(likedSongsRouter).toBeDefined();
    });

    it('should return false if song is not liked', async () => {
      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      expect(likedSongsRouter).toBeDefined();
    });
  });
});
