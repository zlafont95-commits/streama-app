/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';

interface VisitedPage {
  path: string;
  label: string;
  timestamp: number;
}

const STORAGE_KEY = 'streama_recently_visited';
const MAX_RECENT_PAGES = 5;

const ROUTE_LABELS: Record<string, string> = {
  '/': 'Home',
  '/music': 'Music',
  '/videos': 'Videos',
  '/playlists': 'Playlists',
  '/liked-songs': 'Liked Songs',
  '/messages': 'Messages',
  '/settings': 'Settings',
};

export function useRecentlyVisited() {
  const [location] = useLocation();
  const [recentPages, setRecentPages] = useState<VisitedPage[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setRecentPages(JSON.parse(stored));
      }
    } catch (error) {
      console.error('[RecentlyVisited] Failed to load:', error);
    }
  }, []);

  useEffect(() => {
    if (location === '/' || !ROUTE_LABELS[location]) return;

    setRecentPages((prev) => {
      const filtered = prev.filter((p) => p.path !== location);
      const updated = [
        { path: location, label: ROUTE_LABELS[location], timestamp: Date.now() },
        ...filtered,
      ].slice(0, MAX_RECENT_PAGES);

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('[RecentlyVisited] Failed to save:', error);
      }

      return updated;
    });
  }, [location]);

  return { recentPages };
}
