/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { describe, it, expect } from 'vitest';
import { getKeyboardShortcutsHelp } from '@/hooks/useKeyboardShortcuts';

describe('useKeyboardShortcuts', () => {
  describe('Keyboard Shortcuts Help', () => {
    it('should return keyboard shortcuts help', () => {
      const shortcuts = getKeyboardShortcutsHelp();
      expect(shortcuts).toBeDefined();
      expect(Array.isArray(shortcuts)).toBe(true);
    });

    it('should have at least 2 shortcuts', () => {
      const shortcuts = getKeyboardShortcutsHelp();
      expect(shortcuts.length).toBeGreaterThanOrEqual(2);
    });

    it('should have search shortcut', () => {
      const shortcuts = getKeyboardShortcutsHelp();
      const searchShortcut = shortcuts.find(s => s.category === 'Search');
      expect(searchShortcut).toBeDefined();
      expect(searchShortcut?.keys).toContain('Ctrl+K');
    });

    it('should have navigation shortcut', () => {
      const shortcuts = getKeyboardShortcutsHelp();
      const navShortcut = shortcuts.find(s => s.category === 'Navigation');
      expect(navShortcut).toBeDefined();
      expect(navShortcut?.keys).toContain('Escape');
    });

    it('should have correct shortcut structure', () => {
      const shortcuts = getKeyboardShortcutsHelp();
      shortcuts.forEach(shortcut => {
        expect(shortcut).toHaveProperty('keys');
        expect(shortcut).toHaveProperty('description');
        expect(shortcut).toHaveProperty('category');
      });
    });
  });
});
