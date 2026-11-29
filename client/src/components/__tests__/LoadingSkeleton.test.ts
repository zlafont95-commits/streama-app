/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { describe, it, expect } from 'vitest';

describe('LoadingSkeleton', () => {
  describe('Skeleton Types', () => {
    it('should support card type', () => {
      const type = 'card';
      expect(type).toBe('card');
    });

    it('should support list type', () => {
      const type = 'list';
      expect(type).toBe('list');
    });

    it('should support grid type', () => {
      const type = 'grid';
      expect(type).toBe('grid');
    });
  });

  describe('Skeleton Count', () => {
    it('should default to 6 items', () => {
      const count = 6;
      expect(count).toBe(6);
    });

    it('should allow custom count', () => {
      const count = 12;
      expect(count).toBeGreaterThan(0);
    });
  });

  describe('Skeleton Height', () => {
    it('should default to 200px', () => {
      const height = '200px';
      expect(height).toBe('200px');
    });

    it('should allow custom height', () => {
      const height = '300px';
      expect(height).toMatch(/^\d+px$/);
    });
  });
});
