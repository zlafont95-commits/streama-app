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

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { 
  Menu, Search, Mic, Home, Compass, Music, Heart, Clock, Zap, Trophy, Users, Settings, LogOut,
  Video, Radio, Play, Share2, MessageCircle, Gift, TrendingUp, BarChart3, Key, Smartphone,
  Headphones, Layers, UserPlus, Bell, DollarSign, CreditCard, Eye, Lock, PawPrint,
  Globe, Radio as RadioIcon, Download, Upload, Mail, ChevronDown, ChevronRight, X, Star, Swords, Disc3
} from 'lucide-react';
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

interface YouTubeLayoutProps {
  children: React.ReactNode;
  currentPage?: string;
}

interface SidebarSection {
  category: string;
  items: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    route: string;
  }>;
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

const SIDEBAR_ITEMS: SidebarSection[] = [
  { category: 'CORE', items: [
    { id: 'home', label: 'Home', icon: Home, route: '/' },
    { id: 'discover', label: 'Discover', icon: Compass, route: '/discover' },
    { id: 'search', label: 'Search', icon: Search, route: '/search' },
  ]},
  { category: 'CONTENT', items: [
    { id: 'music', label: 'Music', icon: Music, route: '/music' },
    { id: 'videos', label: 'Videos', icon: Video, route: '/videos' },
    { id: 'podcasts', label: 'Podcasts', icon: RadioIcon, route: '/podcasts' },
    { id: 'playlists', label: 'Playlists', icon: Layers, route: '/playlists' },
    { id: 'liked', label: 'Liked Songs', icon: Heart, route: '/liked-songs' },
    { id: 'history', label: 'Listening History', icon: Clock, route: '/listening-history' },
  ]},
  { category: 'SOCIAL & COMMUNITY', items: [
    { id: 'social-feed', label: 'Social Feed', icon: TrendingUp, route: '/social-feed' },
    { id: 'social-hub', label: 'Social Hub', icon: Users, route: '/social-hub' },
    { id: 'active-users', label: 'Active Users', icon: Eye, route: '/active-users' },
    { id: 'friend-sync', label: 'Friends', icon: UserPlus, route: '/friend-sync' },
    { id: 'streaming-groups', label: 'Streaming Groups', icon: Users, route: '/streaming-groups' },
  ]},
  { category: 'MESSAGING', items: [
    { id: 'messages', label: 'Messages', icon: MessageCircle, route: '/messages' },
    { id: 'chat', label: 'Chat', icon: MessageCircle, route: '/chat' },
    { id: 'live-chat', label: 'Live Chat', icon: MessageCircle, route: '/live-chat' },
    { id: 'video-chat', label: 'Video Chat', icon: Video, route: '/video-chat' },
    { id: 'unified-messaging', label: 'Unified Messaging', icon: MessageCircle, route: '/unified-messaging' },
    { id: 'group-chat', label: 'Group Chat', icon: Users, route: '/group-chat' },
    { id: 'cross-platform-chat', label: 'Cross-Platform Chat', icon: Globe, route: '/cross-platform-chat' },
  ]},
  { category: 'GROUPS & EVENTS', items: [
    { id: 'group-invites', label: 'Group Invites', icon: Mail, route: '/group-invites' },
    { id: 'video-invites', label: 'Video Invites', icon: Video, route: '/video-invites' },
    { id: 'watch-party', label: 'Watch Party', icon: Play, route: '/watch-party' },
    { id: 'music-queue', label: 'Music Queue', icon: Layers, route: '/music-queue' },
    { id: 'dj-mode', label: 'DJ Mode', icon: Disc3, route: '/dj-mode' },
    { id: 'listening-activity', label: 'Listening Activity', icon: BarChart3, route: '/listening-activity' },
  ]},
  { category: 'ENGAGEMENT & REWARDS', items: [
    { id: 'points', label: 'Points Dashboard', icon: Zap, route: '/points' },
    { id: 'tasks', label: 'Tasks & Rewards', icon: Gift, route: '/tasks' },
    { id: 'points-advanced', label: 'Points Advanced', icon: Zap, route: '/points-advanced' },
    { id: 'gift-points', label: 'Gift Points', icon: Gift, route: '/gift-points' },
    { id: 'achievements', label: 'Achievements', icon: Trophy, route: '/achievements' },
    { id: 'companion', label: 'My Companion', icon: PawPrint, route: '/companion' },
    { id: 'companion-multiplayer', label: 'Companion Arena', icon: Swords, route: '/companion/multiplayer' },
    { id: 'memecards', label: 'Pet MemeCards', icon: Star, route: '/memecards' },
    { id: 'referrals', label: 'Referrals', icon: Share2, route: '/referrals' },
    { id: 'notifications', label: 'Notifications', icon: Bell, route: '/notifications' },
  ]},
  { category: 'PAYMENT & SUBSCRIPTION', items: [
    { id: 'subscription', label: 'Subscription Manager', icon: CreditCard, route: '/subscription' },
    { id: 'products', label: 'Payment Products', icon: DollarSign, route: '/products' },
    { id: 'checkout', label: 'Checkout', icon: CreditCard, route: '/checkout' },
    { id: 'stripe-checkout', label: 'Stripe Checkout', icon: CreditCard, route: '/stripe-checkout' },
    { id: 'pricing', label: 'Pricing', icon: DollarSign, route: '/pricing' },
    { id: 'payment-history', label: 'Payment History', icon: BarChart3, route: '/payment-history' },
  ]},
  { category: 'ANALYTICS & INSIGHTS', items: [
    { id: 'analytics', label: 'Analytics', icon: BarChart3, route: '/analytics' },
    { id: 'payment-analytics', label: 'Payment Analytics', icon: BarChart3, route: '/payment-analytics' },
    { id: 'live-metrics', label: 'Live Metrics', icon: TrendingUp, route: '/live-metrics' },
  ]},
  { category: 'INTEGRATIONS', items: [
    { id: 'integrations', label: 'Integrations', icon: Layers, route: '/integrations' },
    { id: 'api-keys', label: 'API Keys', icon: Key, route: '/api-keys' },
    { id: 'oauth-connections', label: 'OAuth Connections', icon: Lock, route: '/oauth-connections' },
    { id: 'connectivity-hub', label: 'Connectivity Hub', icon: Globe, route: '/connectivity-hub' },
    { id: 'platform-connections', label: 'Platform Connections', icon: Globe, route: '/platform-connections' },
    { id: 'social-apps', label: 'Social Apps', icon: Users, route: '/social-apps' },
    { id: 'cross-app', label: 'Cross-App', icon: Share2, route: '/cross-app' },
  ]},
  { category: 'CONTENT MANAGEMENT', items: [
    { id: 'creator-catalog', label: 'Creator Catalog', icon: Upload, route: '/creator-catalog' },
    { id: 'playlist-import', label: 'Playlist Import', icon: Download, route: '/playlist-import' },
    { id: 'ipfs-upload', label: 'IPFS Upload', icon: Upload, route: '/ipfs-upload' },
    { id: 'mass-invite', label: 'Mass Invite', icon: UserPlus, route: '/mass-invite' },
    { id: 'rewards', label: 'Connectivity Rewards', icon: Gift, route: '/rewards' },
  ]},
  { category: 'DEVICE & MEDIA', items: [
    { id: 'device-casting', label: 'Device Casting', icon: Smartphone, route: '/device-casting' },
    { id: 'casting', label: 'Casting', icon: Share2, route: '/casting' },
    { id: 'hearing-test', label: 'Hearing Test', icon: Headphones, route: '/hearing-test' },
  ]},
  { category: 'SYSTEM & SETTINGS', items: [
    { id: 'settings', label: 'Settings', icon: Settings, route: '/settings' },
    { id: 'push-notifications', label: 'Push Notifications', icon: Bell, route: '/push-notifications' },
    { id: 'enhanced-features', label: 'Enhanced Features', icon: Zap, route: '/enhanced-features' },
    { id: 'license', label: 'License Management', icon: Key, route: '/license' },
    { id: 'admin-licenses', label: 'Admin License Portal', icon: Key, route: '/admin/licenses' },
  ]},
];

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
}: { 
  section: SidebarSection;
  isExpanded: boolean;
  onToggle: () => void;
  currentRoute: string;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  unreadCount: number;
}) {
  return (
    <div className="border-b border-yellow-500/10 pb-4">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-yellow-500/10 transition-colors"
      >
        <h3 className="text-xs font-bold text-yellow-500/60 uppercase">
          {section.category}
        </h3>
        {isExpanded ? (
          <ChevronDown className="w-4 h-4 text-yellow-500/60" />
        ) : (
          <ChevronRight className="w-4 h-4 text-yellow-500/60" />
        )}
      </button>

      {isExpanded && (
        <div className="space-y-1 mt-2 animate-in fade-in duration-200">
          {section.items.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.route;
            const isFavorite = favorites.has(item.id);
            const accent = getSidebarItemAccent(item.id);

            return (
              <div key={item.id} className="group relative">
                <Link
                  href={item.route}
                  className={`glass-nav-item flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                    isActive ? accent.active : accent.inactive
                  }`}
                >
                  <Icon className={`h-4 w-4 flex-shrink-0 ${accent.icon}`} />
                  <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                  {item.id === 'notifications' && unreadCount > 0 && <span aria-label={`${unreadCount} unread notifications`} className="min-w-4 rounded-full bg-yellow-400 px-1 text-center text-[10px] font-black leading-4 text-black">{unreadCount > 99 ? '99+' : unreadCount}</span>}
                </Link>
                <button
                  type="button"
                  aria-label={`${isFavorite ? 'Remove' : 'Add'} ${item.label} ${isFavorite ? 'from' : 'to'} favorites`}
                  onClick={() => onToggleFavorite(item.id)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"
                >
                  <Star className={`h-3 w-3 ${isFavorite ? 'fill-yellow-400 text-yellow-400' : 'text-yellow-500/40'}`} />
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
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['CORE', 'CONTENT'])
  );
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [sidebarSearchQuery, setSidebarSearchQuery] = useState('');
  const { user, logout, isAuthenticated } = useAuth();
  const [location] = useLocation();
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

  // Filter sidebar items based on search query
  const filteredSidebarItems = useMemo(() => {
    if (!sidebarSearchQuery.trim()) {
      return SIDEBAR_ITEMS;
    }

    const query = sidebarSearchQuery.toLowerCase();
    return SIDEBAR_ITEMS.map(section => ({
      ...section,
      items: section.items.filter(item =>
        item.label.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query)
      )
    })).filter(section => section.items.length > 0);
  }, [sidebarSearchQuery]);

  // Get favorite items
  const favoriteItems = useMemo(() => {
    const allItems = SIDEBAR_ITEMS.flatMap(s => s.items);
    return allItems.filter(item => favorites.has(item.id));
  }, [favorites]);

  return (
    <div className="streama-app-shell min-h-screen bg-black text-white flex flex-col">
      {/* Top Navigation Bar */}
      <nav className="glass-nav fixed top-0 left-0 right-0 z-50 border-b h-16 flex items-center px-4 gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="glass-nav-item text-yellow-300 hover:bg-yellow-500/15 flex-shrink-0 rounded-xl"
        >
          <Menu className="w-6 h-6" />
        </Button>

        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer rounded-xl px-1.5 py-1 hover:bg-white/5 transition-colors">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-yellow-300/20 bg-yellow-400/10 shadow-[0_0_24px_rgba(250,204,21,0.16)]"><Music className="w-4 h-4 text-yellow-300" /></div>
            <span className="font-bold text-lg tracking-tight text-yellow-200 hidden sm:inline">Streama</span>
          </div>
        </Link>

        <div className="flex-1 max-w-2xl mx-auto hidden md:flex">
          <RealtimeSearchBar />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleVoiceSearch}
            className={`glass-nav-item text-yellow-300 hover:bg-yellow-500/15 flex-shrink-0 rounded-xl ${isListening ? 'bg-red-500/30' : ''}`}
          >
            <Mic className={`w-5 h-5 ${isListening ? 'animate-pulse' : ''}`} />
          </Button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link href="/notifications" aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'} className="glass-nav-item relative grid h-9 w-9 place-items-center rounded-xl text-yellow-300 hover:bg-yellow-500/15" title="Notifications">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-yellow-400 px-1 text-center text-[10px] font-black leading-4 text-black">{unreadCount > 99 ? '99+' : unreadCount}</span>}
              </Link>
              {user && (
                <div aria-label={`${user.name || 'User'} account`} className="flex h-9 w-9 items-center justify-center rounded-xl border border-yellow-300/25 bg-gradient-to-br from-yellow-300/20 to-amber-500/10 text-xs font-black text-yellow-100 shadow-[0_0_24px_rgba(250,204,21,0.13)]" title={user.name || 'User'}>{(user.name || 'U').trim().slice(0, 1).toUpperCase()}</div>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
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
      <div className="flex flex-1 pt-16 pb-20">
        {/* Collapsible Sidebar */}
        <aside
          className={`glass-sidebar fixed left-0 top-16 bottom-20 w-80 border-r overflow-y-auto transition-all duration-300 z-40 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          <div className="p-4 space-y-4">
            {/* Sidebar Search */}
            <div className="relative">
              <Input
                placeholder="Search pages..."
                value={sidebarSearchQuery}
                onChange={(e) => setSidebarSearchQuery(e.target.value)}
                className="bg-yellow-500/10 border-yellow-500/30 text-yellow-400 placeholder:text-yellow-500/40 pr-8"
              />
              {sidebarSearchQuery && (
                <button
                  onClick={() => setSidebarSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-yellow-500/60 hover:text-yellow-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Favorites Section */}
            {favoriteItems.length > 0 && (
              <div className="border-b border-yellow-500/10 pb-4">
                <h3 className="text-xs font-bold text-yellow-500/60 uppercase mb-2">
                  ⭐ Favorites
                </h3>
                <div className="space-y-1">
                  {favoriteItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location === item.route;

                    return (
                      <Link
                        key={item.id}
                        href={item.route}
                        className={`glass-nav-item flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                          isActive
                            ? 'bg-yellow-500/30 text-yellow-100'
                            : 'text-yellow-400/70 hover:bg-yellow-500/15 hover:text-yellow-200'
                        }`}
                      >
                        <Icon className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sidebar Sections */}
            <div className="space-y-2">
              {filteredSidebarItems.map((section) => (
                <SidebarSection
                  key={section.category}
                  section={section}
                  isExpanded={expandedSections.has(section.category)}
                  onToggle={() => toggleSection(section.category)}
                  currentRoute={location}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                  unreadCount={unreadCount}
                />
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main
          className={`streama-main-frame flex-1 touch-pan-y md:ml-80 overflow-y-auto ${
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
      <nav className="glass-nav fixed bottom-0 left-0 right-0 z-40 border-t h-20 md:hidden flex items-center justify-around px-2">
        {[
          { id: 'home', icon: Home, route: '/' },
          { id: 'discover', icon: Compass, route: '/discover' },
          { id: 'search', icon: Search, route: '/search' },
          { id: 'settings', icon: Settings, route: '/settings' },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = location === item.route;

          return (
            <Link
              key={item.id}
              href={item.route}
              className={`glass-nav-item flex flex-col items-center gap-1 rounded-xl p-2 transition-colors ${
                isActive
                  ? 'text-yellow-400'
                  : 'text-yellow-400/60 hover:text-yellow-400'
              }`}
            >
              <Icon className="h-6 w-6" />
              <span className="text-xs">{item.id}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
