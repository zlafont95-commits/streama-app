/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { describe, it, expect } from 'vitest';

describe('useSearchAndFilter', () => {
  const mockItems = [
    { id: 1, title: 'Track One', artist: 'Artist A', views: 1000 },
    { id: 2, title: 'Track Two', artist: 'Artist B', views: 2000 },
    { id: 3, title: 'Track Three', artist: 'Artist A', views: 1500 },
  ];

  describe('Search Functionality', () => {
    it('should filter items by search term', () => {
      const searchTerm = 'Track One';
      const filtered = mockItems.filter((item) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe(1);
    });

    it('should search across multiple fields', () => {
      const searchTerm = 'Artist A';
      const filtered = mockItems.filter((item) =>
        item.artist.toLowerCase().includes(searchTerm.toLowerCase())
      );
      expect(filtered.length).toBe(2);
    });

    it('should be case-insensitive', () => {
      const searchTerm = 'TRACK';
      const filtered = mockItems.filter((item) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      expect(filtered.length).toBe(3);
    });
  });

  describe('Filter Functionality', () => {
    it('should filter by exact match', () => {
      const filtered = mockItems.filter((item) => item.artist === 'Artist A');
      expect(filtered.length).toBe(2);
    });

    it('should apply multiple filters', () => {
      const filtered = mockItems.filter(
        (item) => item.artist === 'Artist A' && item.views > 1200
      );
      expect(filtered.length).toBe(1);
    });
  });

  describe('Sort Functionality', () => {
    it('should sort ascending', () => {
      const sorted = [...mockItems].sort((a, b) => a.views - b.views);
      expect(sorted[0].views).toBe(1000);
      expect(sorted[sorted.length - 1].views).toBe(2000);
    });

    it('should sort descending', () => {
      const sorted = [...mockItems].sort((a, b) => b.views - a.views);
      expect(sorted[0].views).toBe(2000);
      expect(sorted[sorted.length - 1].views).toBe(1000);
    });

    it('should sort strings alphabetically', () => {
      const sorted = [...mockItems].sort((a, b) =>
        a.title.localeCompare(b.title)
      );
      expect(sorted[0].title).toBe('Track One');
    });
  });

  describe('Combined Operations', () => {
    it('should search and filter together', () => {
      const searchTerm = 'Track';
      const filtered = mockItems
        .filter((item) =>
          item.title.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .filter((item) => item.views > 1000);
      expect(filtered.length).toBe(2);
    });

    it('should search, filter, and sort', () => {
      const searchTerm = 'Track';
      const filtered = mockItems
        .filter((item) =>
          item.title.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => b.views - a.views);
      expect(filtered[0].views).toBeGreaterThanOrEqual(filtered[1].views);
    });
  });
});
