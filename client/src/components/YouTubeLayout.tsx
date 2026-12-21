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
 * Last Updated: May 9, 2026
 */

/**
 * YouTube-Style Layout Component
 * Main layout wrapper with top nav, bottom nav, and collapsible sidebar with ALL features
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Search, Mic, Home, Compass, Sparkles, Music, Users, LogOut, Layers, Bell, ChevronDown, ChevronRight, X, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { trpc } from '@/lib/trpc';
import { Link, useLocation } from 'wouter';
import { toast } from 'sonner';
import { RealtimeSearchBar } from './RealtimeSearchBar';
import { OPEN_STREAMA_SEARCH_EVENT } from './RealtimeSearchBar';
import BreadcrumbNavigation from './BreadcrumbNavigation';
import { useSwipeNavigation } from '@/hooks/useSwipeNavigation';
import { useRealtimeSubscription } from '@/hooks/useRealtimeSubscription';
import { MOBILE_PRIMARY_DESTINATIONS } from '@/lib/navigationDestinations';
import { expandActiveFeatureSection, getVisibleFeatureSections, getFavoriteFeatureItems, isFeatureRouteActive, type FeatureNavigationSection as SidebarSection } from '@/lib/featureNavigation';
import { NO_FEATURE_ACCESS } from '@shared/featureAccess';

interface YouTubeLayoutProps {
  children: React.ReactNode;
  currentPage?: string;
}

type SidebarAccent = {
  active: string;
  inactive: string;
  icon: string;
};

const SIDEBAR_ACCENTS: Record<"default" | "purple" | "cyan" | "pink" | "green" | "orange", SidebarAccent> = {
  default: {
    active: "bg-yellow-500/30 text-yellow-300",
    inactive: "text-yellow-400/70 hover:bg-yellow-500/15 hover:text-yellow-300",
    icon: "text-yellow-300",
  },
  purple: {
    active: "bg-purple-500/25 text-purple-100",
    inactive: "text-purple-200/70 hover:bg-purple-500/15 hover:text-purple-100",
    icon: "text-purple-300",
  },
  cyan: {
    active: "bg-cyan-500/25 text-cyan-100",
    inactive: "text-cyan-200/70 hover:bg-cyan-500/15 hover:text-cyan-100",
    icon: "text-cyan-300",
  },
  pink: {
    active: "bg-pink-500/25 text-pink-100",
    inactive: "text-pink-200/70 hover:bg-pink-500/15 hover:text-pink-100",
    icon: "text-pink-300",
  },
  green: {
    active: "bg-green-500/25 text-green-100",
    inactive: "text-green-200/70 hover:bg-green-500/15 hover:text-green-100",
    icon: "text-green-300",
  },
  orange: {
    active: "bg-orange-500/25 text-orange-100",
    inactive: "text-orange-200/70 hover:bg-orange-500/15 hover:text-orange-100",
    icon: "text-orange-300",
  },
};

function getSidebarItemAccent(itemId: string): SidebarAccent {
  if (["discover", "social-feed", "live-metrics"].includes(itemId)) return SIDEBAR_ACCENTS.orange;
  if (["music", "videos", "podcasts", "playlists", "liked", "history", "music-queue", "dj-mode"].includes(itemId)) return SIDEBAR_ACCENTS.cyan;
  if (["social-hub", "active-users", "friend-sync", "streaming-groups", "messages", "chat", "live-chat", "video-chat", "unified-messaging", "group-chat", "cross-platform-chat"].includes(itemId)) return SIDEBAR_ACCENTS.purple;
  if (itemId === "achievements") return SIDEBAR_ACCENTS.green;
  if (["points", "tasks", "points-advanced", "gift-points", "companion", "companion-multiplayer", "memecards", "referrals", "notifications"].includes(itemId)) return SIDEBAR_ACCENTS.pink;
  return SIDEBAR_ACCENTS.default;
}

/**
 * Collapsible Sidebar Section Component
 */
function SidebarSection({ 
  section, 
  isExpanded, 
  onToggle, 
  currentRoute,
  favorites,
  onToggleFavorite,
  unreadCount,
  onNavigate,
  isSearchResult,
}: { 
  section: SidebarSection;
  isExpanded: boolean;
  onToggle: () => void;
  currentRoute: string;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  unreadCount: number;
  onNavigate: () => void;
  isSearchResult: boolean;
}) {
  const sectionId = `feature-section-${section.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div className="border-b border-yellow-500/10 pb-4">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={sectionId}
        disabled={isSearchResult}
        className="flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-yellow-500/10 disabled:cursor-default"
      >
        <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
          {section.category}
        </span>
        {!isSearchResult && (isExpanded ? (
          <ChevronDown className="w-4 h-4 text-yellow-500/60" />
        ) : (
          <ChevronRight className="w-4 h-4 text-yellow-500/60" />
        ))}
      </button>

      {isExpanded && (
        <div id={sectionId} className="space-y-1 mt-2 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
          {section.items.map((item) => {
            const Icon = item.icon;
            const isActive = isFeatureRouteActive(item.route, currentRoute);
            const isFavorite = favorites.has(item.id);
            const accent = getSidebarItemAccent(item.id);

            return (
              <div key={item.id} className="group relative">
                <Link
                  href={item.route}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={`glass-nav-item flex min-h-11 w-full items-center gap-2 rounded-xl py-2 pl-3 pr-12 text-sm transition-colors ${
                    isActive ? accent.active : accent.inactive
                  }`}
                >
                  <Icon className={`h-4 w-4 flex-shrink-0 ${accent.icon}`} />
                  <span className="min-w-0 flex-1 text-left"><span className="block truncate">{item.label}</span>{item.statusLabel && <span className="block text-[10px] font-medium text-slate-400">{item.statusLabel}</span>}</span>
                  {item.id === 'notifications' && unreadCount > 0 && <span aria-label={`${unreadCount} unread notifications`} className="min-w-4 rounded-full bg-yellow-400 px-1 text-center text-[10px] font-black leading-4 text-black">{unreadCount > 99 ? '99+' : unreadCount}</span>}
                </Link>
                <button
                  type="button"
                  aria-label={`${isFavorite ? 'Remove' : 'Add'} ${item.label} ${isFavorite ? 'from' : 'to'} favorites`}
                  aria-pressed={isFavorite}
                  onClick={() => onToggleFavorite(item.id)}
                  className="absolute right-2 top-1/2 grid min-h-8 min-w-8 -translate-y-1/2 place-items-center rounded-lg opacity-70 transition-opacity hover:bg-white/5 hover:opacity-100 focus:opacity-100"
                >
                  <Star aria-hidden="true" className={`h-4 w-4 ${isFavorite ? 'fill-yellow-400 text-yellow-400' : 'text-slate-400'}`} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function YouTubeLayout({ children }: YouTubeLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const featureMenuTrigger = useRef<HTMLButtonElement | null>(null);
  const sidebarSearchInput = useRef<HTMLInputElement | null>(null);
  const mainContentRef = useRef<HTMLElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['CORE', 'CONTENT'])
  );
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [sidebarSearchQuery, setSidebarSearchQuery] = useState('');
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();
  const [location] = useLocation();
  const previousLocation = useRef(location);
  const { swipeDirection, onTouchStart, onTouchEnd, onTouchCancel, canSwipe } = useSwipeNavigation();
  const utils = trpc.useUtils();
  const presenceSettings = trpc.presence.getSettings.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const { mutate: recordPresence } = trpc.presence.heartbeat.useMutation();
  const refreshUnreadNotifications = useCallback((update: unknown) => {
    if (typeof update === 'object' && update !== null && 'type' in update && update.type === 'notification') void utils.notifications.getUnreadCount.invalidate();
  }, [utils.notifications]);
  useRealtimeSubscription({ channels: [], onUpdate: refreshUnreadNotifications, enabled: isAuthenticated });
  const unreadNotifications = trpc.notifications.getUnreadCount.useQuery(undefined, {
    enabled: isAuthenticated,
    retry: false,
  });
  const unreadCount = typeof unreadNotifications.data === 'number' && unreadNotifications.data > 0
    ? unreadNotifications.data
    : 0;

  const closeFeatureMenu = () => {
    setSidebarOpen(false);
    featureMenuTrigger.current?.focus();
  };

  const navigateFromFeatureMenu = () => {
    setSidebarOpen(false);
    mainContentRef.current?.focus();
  };

  useEffect(() => {
    if (previousLocation.current === location) return;
    previousLocation.current = location;
    if (!sidebarOpen) return;
    setSidebarOpen(false);
    mainContentRef.current?.focus();
  }, [location, sidebarOpen]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      closeFeatureMenu();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [sidebarOpen]);

  useEffect(() => {
    if (sidebarOpen) sidebarSearchInput.current?.focus();
  }, [sidebarOpen]);

  const toggleFeatureMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    featureMenuTrigger.current = event.currentTarget;
    setSidebarOpen(open => !open);
  };

  useEffect(() => {
    if (!isAuthenticated || presenceSettings.data?.visibility !== 'friends') return;
    const recordForegroundPresence = () => void recordPresence();
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') recordForegroundPresence();
    };
    recordForegroundPresence();
    window.addEventListener('focus', recordForegroundPresence);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('focus', recordForegroundPresence);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAuthenticated, presenceSettings.data?.visibility, recordPresence]);

  useEffect(() => {
    const handleGlobalSearchShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        window.dispatchEvent(new Event(OPEN_STREAMA_SEARCH_EVENT));
      }
    };

    window.addEventListener('keydown', handleGlobalSearchShortcut);
    return () => window.removeEventListener('keydown', handleGlobalSearchShortcut);
  }, []);

  const handleVoiceSearch = () => {
    setIsListening(false);
    window.dispatchEvent(new Event(OPEN_STREAMA_SEARCH_EVENT));
    toast.message('Voice search is available from the microphone in the search box.');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    window.dispatchEvent(new CustomEvent(OPEN_STREAMA_SEARCH_EVENT, { detail: { query } }));
    setSearchQuery('');
  };

  const toggleSection = (category: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedSections(newExpanded);
  };

  const toggleFavorite = (id: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
    } else {
      newFavorites.add(id);
    }
    setFavorites(newFavorites);
  };

  // Filter capabilities before projecting search or favorites. Backend guards remain authoritative.
  const navigationAccess = !authLoading && isAuthenticated ? user?.navigationAccess ?? NO_FEATURE_ACCESS : NO_FEATURE_ACCESS;
  const visibleFeatureSections = useMemo(
    () => getVisibleFeatureSections(navigationAccess),
    [navigationAccess],
  );
  const filteredSidebarItems = useMemo(
    () => getVisibleFeatureSections(navigationAccess, sidebarSearchQuery),
    [navigationAccess, sidebarSearchQuery],
  );
  useEffect(() => {
    setExpandedSections(current => expandActiveFeatureSection(current, visibleFeatureSections, location));
  }, [visibleFeatureSections, location]);
  const favoriteItems = useMemo(
    () => getFavoriteFeatureItems(navigationAccess, favorites),
    [navigationAccess, favorites],
  );

  return (
    <div className="streama-app-shell min-h-screen bg-black text-white flex flex-col">
      <a href="#streama-main-content" className="streama-skip-link">Skip to content</a>
      {/* Top Navigation Bar */}
      <nav aria-label="Main navigation" className="glass-nav fixed top-0 left-0 right-0 z-50 border-b h-16 flex items-center px-3 gap-2 sm:px-4 sm:gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleFeatureMenu}
          aria-label={sidebarOpen ? 'Close feature menu' : 'Open feature menu'}
          aria-expanded={sidebarOpen}
          aria-controls="streama-feature-navigation"
          className="glass-nav-item text-yellow-300 hover:bg-yellow-500/15 flex-shrink-0 rounded-xl md:hidden"
        >
          <Menu aria-hidden="true" className="w-6 h-6" />
        </Button>

        <Link href="/" aria-label="Streama home">
          <div className="flex items-center gap-2 cursor-pointer rounded-xl px-1.5 py-1 hover:bg-white/5 transition-colors">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-yellow-300/20 bg-yellow-400/10 shadow-[0_0_24px_rgba(250,204,21,0.16)]"><Music className="w-4 h-4 text-yellow-300" /></div>
            <span className="font-bold text-base tracking-tight text-yellow-200 sm:text-lg">Streama</span>
          </div>
        </Link>

        <div className="flex-1 max-w-2xl mx-auto hidden md:flex">
          <RealtimeSearchBar />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open search"
            onClick={() => window.dispatchEvent(new Event(OPEN_STREAMA_SEARCH_EVENT))}
            className="glass-nav-item text-yellow-300 hover:bg-yellow-500/15 flex-shrink-0 rounded-xl md:hidden"
          >
            <Search aria-hidden="true" className="w-5 h-5" />
          </Button>

          <Button variant="ghost" size="icon" aria-label="Open voice search" onClick={handleVoiceSearch} className="glass-nav-item hidden flex-shrink-0 rounded-xl text-yellow-300 hover:bg-yellow-500/15 md:inline-flex">
            <Mic aria-hidden="true" className={`h-5 w-5 ${isListening ? 'animate-pulse' : ''}`} />
          </Button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link href="/notifications" aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'} className="glass-nav-item relative grid h-9 w-9 place-items-center rounded-xl text-yellow-300 hover:bg-yellow-500/15" title="Notifications">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-yellow-400 px-1 text-center text-[10px] font-black leading-4 text-black">{unreadCount > 99 ? '99+' : unreadCount}</span>}
              </Link>
              {user && (
                <Link href="/account" aria-label="Open your account" className="flex h-9 w-9 items-center justify-center rounded-xl border border-yellow-300/25 bg-gradient-to-br from-yellow-300/20 to-amber-500/10 text-xs font-black text-yellow-100 shadow-[0_0_24px_rgba(250,204,21,0.13)]" title={user.name || 'User'}>{(user.name || 'U').trim().slice(0, 1).toUpperCase()}</Link>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                aria-label="Log out"
                className="glass-nav-item rounded-xl text-yellow-300 hover:bg-yellow-500/15"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button
              onClick={() => (window.location.href = getLoginUrl())}
              className="rounded-xl border border-yellow-200/60 bg-gradient-to-r from-yellow-300 to-amber-400 px-4 font-bold text-black shadow-[0_10px_28px_rgba(250,204,21,0.22)] hover:from-yellow-200 hover:to-yellow-300"
            >
              Sign In
            </Button>
          )}
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex flex-1 pt-16 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        {sidebarOpen && <button type="button" aria-label="Close feature menu backdrop" onClick={closeFeatureMenu} className="fixed inset-x-0 top-16 bottom-20 z-30 bg-black/60 md:hidden" />}
        {/* Intentional nonmodal disclosure: the page remains tabbable while mobile navigation is open. */}
        <aside
          id="streama-feature-navigation"
          aria-label="All features"
          className={`glass-sidebar fixed left-0 top-16 bottom-[calc(5rem+env(safe-area-inset-bottom))] w-80 max-w-[calc(100vw-1rem)] border-r overflow-y-auto transition-transform duration-300 z-40 md:bottom-0 ${
            sidebarOpen ? 'visible translate-x-0' : 'invisible -translate-x-full md:visible md:translate-x-0'
          }`}
        >
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between px-1"><h2 className="text-sm font-bold text-slate-200">All features</h2><div className="flex items-center gap-2"><span className="text-xs text-slate-400">Your space, your way</span><button type="button" aria-label="Close feature navigation panel" onClick={closeFeatureMenu} className="grid min-h-8 min-w-8 place-items-center rounded-lg text-slate-300 hover:bg-white/5 md:hidden"><X aria-hidden="true" className="h-4 w-4" /></button></div></div>
            <p className="px-1 text-xs leading-5 text-slate-400">Pages retain their sign-in, eligibility and provider-approval requirements.</p>
            {/* Sidebar Search */}
            <div className="relative">
              <Input
                ref={sidebarSearchInput}
                aria-label="Find a feature"
                placeholder="Find a feature…"
                value={sidebarSearchQuery}
                onChange={(e) => setSidebarSearchQuery(e.target.value)}
                className="min-h-11 bg-white/5 border-white/15 text-slate-200 placeholder:text-slate-400 pr-10"
              />
              {sidebarSearchQuery && (
                <button
                  type="button"
                  aria-label="Clear feature search"
                  onClick={() => setSidebarSearchQuery('')}
                  className="absolute right-1 top-1/2 grid min-h-8 min-w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-300 hover:bg-white/5"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Favorites Section */}
            {favoriteItems.length > 0 && (
              <div className="border-b border-yellow-500/10 pb-4">
                <h3 className="text-xs font-bold text-yellow-500/60 uppercase mb-2">
                  Favorites
                </h3>
                <div className="space-y-1">
                  {favoriteItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = isFeatureRouteActive(item.route, location);

                    return (
                      <Link
                        key={item.id}
                        href={item.route}
                        onClick={navigateFromFeatureMenu}
                        aria-current={isActive ? 'page' : undefined}
                        className={`glass-nav-item flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                          isActive
                            ? 'bg-yellow-500/30 text-yellow-100'
                            : 'text-yellow-400/70 hover:bg-yellow-500/15 hover:text-yellow-200'
                        }`}
                      >
                        <Icon className="h-4 w-4 flex-shrink-0" />
                        <span className="min-w-0"><span className="block truncate">{item.label}</span>{item.statusLabel && <span className="block text-[10px] font-medium text-slate-400">{item.statusLabel}</span>}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sidebar Sections */}
            <nav aria-label="Feature navigation" className="space-y-2">
              {filteredSidebarItems.length === 0 && <p role="status" className="rounded-xl border border-white/10 px-3 py-5 text-sm text-slate-300">No matching features. Try a different name.</p>}
              {filteredSidebarItems.map((section) => (
                <SidebarSection
                  key={section.category}
                  section={section}
                  isExpanded={Boolean(sidebarSearchQuery.trim()) || expandedSections.has(section.category)}
                  onToggle={() => toggleSection(section.category)}
                  currentRoute={location}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                  unreadCount={unreadCount}
                  onNavigate={navigateFromFeatureMenu}
                  isSearchResult={Boolean(sidebarSearchQuery.trim())}
                />
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main
          ref={mainContentRef}
          id="streama-main-content"
          tabIndex={-1}
          className={`streama-main-frame min-w-0 flex-1 touch-pan-y md:ml-80 overflow-y-auto ${
            swipeDirection === "left"
              ? "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-2 motion-safe:duration-200"
              : swipeDirection === "right"
                ? "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2 motion-safe:duration-200"
                : "animate-in fade-in duration-300"
          }`}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchCancel}
          aria-label={canSwipe ? "Primary content. Swipe horizontally between primary destinations." : "Primary content"}
        >
          <BreadcrumbNavigation />
          {children}
        </main>
      </div>

      {/* Bottom Navigation (Mobile) */}
      <nav aria-label="Mobile navigation" className="glass-nav fixed bottom-0 left-0 right-0 z-40 border-t h-[calc(5rem+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)] md:hidden flex items-center justify-around px-2">
        {MOBILE_PRIMARY_DESTINATIONS.slice(0, 2).map((item) => {
            const Icon = { home: Home, discover: Compass, library: Layers, together: Users }[item.id];
            const isActive = item.activePaths.some(path => path === location);

            return (
              <Link
                key={item.id}
                href={item.route}
                aria-current={isActive ? 'page' : undefined}
                onClick={navigateFromFeatureMenu}
                className={`glass-nav-item flex min-h-12 min-w-14 flex-col items-center gap-1 rounded-xl p-2 transition-colors ${
                  isActive
                    ? 'bg-yellow-400/10 text-yellow-300'
                    : 'text-slate-300 hover:text-yellow-300'
                }`}
              >
                <Icon aria-hidden="true" className="h-5 w-5" />
                <span className="text-[11px] font-semibold">{item.label}</span>
              </Link>
            );
          })}

          {/* Center Vibrant Futuristic Animated Studio Creation Button */}
          <Link
            href="/stream-studio"
            aria-label="Stream Studio"
            aria-current={location === "/stream-studio" ? "page" : undefined}
            onClick={navigateFromFeatureMenu}
            className="streama-studio-orb relative -mt-6 flex flex-col items-center justify-center group focus:outline-none"
          >
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full p-[2.5px] shadow-[0_0_24px_rgba(168,85,247,0.75)] transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
              <span aria-hidden="true" className="streama-studio-halo absolute inset-0 rounded-full opacity-95 blur-[1px]" />
              <span className="relative flex h-full w-full items-center justify-center rounded-full bg-slate-950/90 backdrop-blur-md border border-white/20">
                <Sparkles aria-hidden="true" className="h-6 w-6 text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.9)] animate-pulse" />
              </span>
            </span>
            <span className="mt-0.5 text-[10px] font-extrabold tracking-wider uppercase bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-yellow-300 bg-clip-text text-transparent">
              Studio
            </span>
          </Link>

          {MOBILE_PRIMARY_DESTINATIONS.slice(2, 3).map((item) => {
          const Icon = { home: Home, discover: Compass, library: Layers, together: Users }[item.id];
          const isActive = item.activePaths.some(path => path === location);

          return (
            <Link
              key={item.id}
              href={item.route}
              aria-current={isActive ? 'page' : undefined}
              onClick={navigateFromFeatureMenu}
              className={`glass-nav-item flex min-h-12 min-w-14 flex-col items-center gap-1 rounded-xl p-2 transition-colors ${
                isActive
                  ? 'bg-yellow-400/10 text-yellow-300'
                  : 'text-slate-300 hover:text-yellow-300'
              }`}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
              <span className="text-[11px] font-semibold">{item.label}</span>
            </Link>
          );
        })}
        <button type="button" onClick={toggleFeatureMenu} aria-controls="streama-feature-navigation" aria-expanded={sidebarOpen} className={`glass-nav-item flex min-h-12 min-w-14 flex-col items-center gap-1 rounded-xl p-2 text-slate-300 ${sidebarOpen ? 'bg-yellow-400/10 text-yellow-300' : 'hover:text-yellow-300'}`}><Menu aria-hidden="true" className="h-5 w-5" /><span className="text-[11px] font-semibold">More</span></button>
      </nav>
    </div>
  );
}
