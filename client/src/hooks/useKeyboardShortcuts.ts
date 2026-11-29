/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { useEffect, useCallback } from 'react';

interface KeyboardShortcutConfig {
  onSearch?: () => void;
  onCloseSidebar?: () => void;
  enabled?: boolean;
}

export function useKeyboardShortcuts({
  onSearch,
  onCloseSidebar,
  enabled = true,
}: KeyboardShortcutConfig) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        onSearch?.();
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseSidebar?.();
      }
    },
    [enabled, onSearch, onCloseSidebar]
  );

  useEffect(() => {
    if (!enabled) return;
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, handleKeyDown]);
}

export function getKeyboardShortcutsHelp() {
  return [
    { keys: 'Ctrl+K', description: 'Open search', category: 'Search' },
    { keys: 'Escape', description: 'Close sidebar', category: 'Navigation' },
  ];
}
