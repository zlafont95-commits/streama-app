/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { useNavigation } from '@/contexts/NavigationContext';

const ROUTE_MAP: Record<string, string> = {
  '/': 'Home',
  '/music': 'Music',
  '/videos': 'Videos',
  '/playlists': 'Playlists',
  '/liked-songs': 'Liked Songs',
  '/social-feed': 'Social Feed',
  '/messages': 'Messages',
  '/settings': 'Settings',
  '/tasks': 'Tasks & Rewards',
  '/points': 'Points Dashboard',
  '/points-dashboard': 'Points Dashboard',
  '/gift-points': 'Gift Points',
  '/discover': 'Discover',
  '/search': 'Search',
  '/watch-party': 'Watch Party',
  '/music-queue': 'Music Queue',
  '/dj-mode': 'DJ Mode',
  '/video-chat': 'Video Chat',
  '/companion': 'My Companion',
  '/companion/multiplayer': 'Companion Arena',
  '/companion/collectible': 'Companion Collectible',
};

export function getBreadcrumbLabel(location: string) {
  if (ROUTE_MAP[location]) return ROUTE_MAP[location];
  return location
    .split('/')
    .filter(Boolean)
    .map(segment => decodeURIComponent(segment).replace(/-/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase()))
    .join(' / ') || 'Home';
}

export default function BreadcrumbNavigation() {
  const { currentPath: location, canGoBack, goBack } = useNavigation();
  
  if (location === '/') {
    return null;
  }

  const label = getBreadcrumbLabel(location);
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 border-b border-yellow-500/10 bg-black/40 px-4 py-2 text-sm">
      <button type="button" onClick={goBack} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-yellow-400/70 transition-colors hover:bg-yellow-500/10 hover:text-yellow-300" aria-label={canGoBack ? "Go back to the previous page" : "Return to Home"}><ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Back</span></button>
      <Link href="/" className="text-yellow-400/70 transition-colors hover:text-yellow-300">Home</Link>
      <ChevronRight className="w-4 h-4 text-yellow-500/40" />
      <span aria-current="page" className="truncate text-yellow-400">{label}</span>
    </nav>
  );
}
