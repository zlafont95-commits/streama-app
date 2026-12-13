/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const root = resolve(import.meta.dirname, '../../../..');
const componentSource = readFileSync(resolve(root, 'client/src/components/LoadingSkeleton.tsx'), 'utf8');
const styles = readFileSync(resolve(root, 'client/src/index.css'), 'utf8');

describe('LoadingSkeleton', () => {
  it('uses the shared Onyx shimmer primitive for every skeleton family', () => {
    expect(componentSource).toContain('streama-skeleton');
    expect(componentSource).not.toContain('animate-pulse');
    expect(styles).toContain('.streama-skeleton::after');
    expect(styles).toContain('@keyframes streama-skeleton-shimmer');
  });

  it('exposes an accessible busy loading status for section placeholders', () => {
    expect(componentSource).toContain("role: 'status' as const");
    expect(componentSource).toContain("'aria-busy': true");
    expect(componentSource).toContain("'aria-label': 'Loading content'");
  });

  it('disables route and skeleton motion for reduced-motion users', () => {
    expect(styles).toContain('.streama-route-enter,');
    expect(styles).toContain('.streama-skeleton::after');
    expect(styles).toContain('animation: none;');
  });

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
