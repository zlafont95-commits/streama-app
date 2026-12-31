/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama), a proprietary music streaming
 * platform. Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License and usage terms:
 * - Use is limited to an authorized Streama build, deployment, validation, or
 *   internal review workflow.
 * - No copying, redistribution, sublicensing, resale, or derivative use is
 *   permitted without prior written permission from Zachary Lafontaine.
 * - This source does not authorize external provider, payment, NFT, wallet,
 *   marketplace, deployment, or gameplay-outcome activation beyond its own
 *   explicitly fail-closed contracts.
 *
 * Licensing inquiries: zlafont95@gmail.com
 */

import type { ComponentType } from "react";
import {
  Home, Compass, Search, Music, Video, Radio, Layers, Heart, Clock, TrendingUp,
  Users, Eye, UserPlus, MessageCircle, Globe, Mail, Play, Disc3, BarChart3,
  Zap, Sparkles, Gift, Trophy, PawPrint, Swords, Star, Share2, Bell, CreditCard,
  DollarSign, Key, Lock, Upload, Download, Smartphone, Headphones, Settings,
  BookOpen, ShieldCheck, FileText, UserRound, ServerCog, Store,
} from "lucide-react";
import { canAccessFeatureRoute, NO_FEATURE_ACCESS, type FeatureAccess } from "@shared/featureAccess";

export type FeatureNavigationItem = {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  route: string;
  keywords?: readonly string[];
  statusLabel?: string;
};

export type FeatureNavigationSection = {
  category: string;
  items: readonly FeatureNavigationItem[];
};

/** True path aliases only; distinct views and gated flows are not aliases. */
export const FEATURE_ROUTE_ALIASES: Readonly<Record<string, string>> = {
  "/history": "/listening-history",
  "/friends": "/friend-sync",
  "/points-dashboard": "/points",
  "/literature-storyteller": "/storili",
  "/ai-book-creator": "/storili",
  "/agent-milton": "/storili",
};

/** Navigation never authorizes a capability or bypasses a page/provider gate. */
export const FEATURE_NAVIGATION: readonly FeatureNavigationSection[] = [
  { category: "CORE", items: [
    { id: "home", label: "Home", icon: Home, route: "/" },
    { id: "discover", label: "Discover", icon: Compass, route: "/discover" },
    { id: "search", label: "Search", icon: Search, route: "/search" },
  ] },
  { category: "CONTENT", items: [
    { id: "music", label: "Music", icon: Music, route: "/music" },
    { id: "explore", label: "Explore Music", icon: Compass, route: "/explore" },
    { id: "videos", label: "Videos", icon: Video, route: "/videos" },
    { id: "podcasts", label: "Podcasts", icon: Radio, route: "/podcasts" },
    { id: "playlists", label: "Playlists", icon: Layers, route: "/playlists" },
    { id: "playlist-library", label: "Playlist Library", icon: Layers, route: "/playlist-library" },
    { id: "liked", label: "Liked Songs", icon: Heart, route: "/liked-songs" },
    { id: "history", label: "Listening History", icon: Clock, route: "/listening-history" },
  ] },
  { category: "DISCOVERY VIEWS", items: [
    { id: "genre-explorer", label: "Genre Explorer", icon: Compass, route: "/genre-explorer" },
    { id: "mood-playlists", label: "Mood Playlists", icon: Heart, route: "/mood-playlists" },
    { id: "new-releases", label: "New Releases", icon: Music, route: "/new-releases" },
    { id: "trending", label: "Trending", icon: TrendingUp, route: "/trending", statusLabel: "Data-dependent" },
  ] },
  { category: "SOCIAL & COMMUNITY", items: [
    { id: "social-feed", label: "Social Feed", icon: TrendingUp, route: "/social-feed" },
    { id: "social-hub", label: "Social Hub", icon: Users, route: "/social-hub" },
    { id: "active-users", label: "Active Users", icon: Eye, route: "/active-users" },
    { id: "friend-sync", label: "Friends", icon: UserPlus, route: "/friend-sync" },
    { id: "streaming-groups", label: "Streaming Groups", icon: Users, route: "/streaming-groups" },
  ] },
  { category: "MESSAGING", items: [
    { id: "messages", label: "Messages", icon: MessageCircle, route: "/messages" },
    { id: "chat", label: "Chat", icon: MessageCircle, route: "/chat" },
    { id: "live-chat", label: "Live Chat", icon: MessageCircle, route: "/live-chat" },
    { id: "live-broadcasts", label: "Live Broadcasts", icon: Radio, route: "/live-broadcasts" },
    { id: "video-chat", label: "Video Chat", icon: Video, route: "/video-chat" },
    { id: "unified-messaging", label: "Unified Messaging", icon: MessageCircle, route: "/unified-messaging" },
    { id: "group-chat", label: "Group Chat", icon: Users, route: "/group-chat" },
    { id: "cross-platform-chat", label: "Cross-Platform Chat", icon: Globe, route: "/cross-platform-chat" },
  ] },
  { category: "GROUPS & EVENTS", items: [
    { id: "group-invites", label: "Group Invites", icon: Mail, route: "/group-invites" },
    { id: "video-invites", label: "Video Invites", icon: Video, route: "/video-invites" },
    { id: "watch-party", label: "Watch Party", icon: Play, route: "/watch-party" },
    { id: "music-queue", label: "Music Queue", icon: Layers, route: "/music-queue" },
    { id: "dj-mode", label: "DJ Mode", icon: Disc3, route: "/dj-mode" },
    { id: "listening-activity", label: "Listening Activity", icon: BarChart3, route: "/listening-activity" },
  ] },
  { category: "ENGAGEMENT & REWARDS", items: [
    { id: "points", label: "Points Dashboard", icon: Zap, route: "/points" },
    { id: "tasks", label: "Tasks & Rewards", icon: Gift, route: "/tasks" },
    { id: "points-advanced", label: "Points Advanced", icon: Zap, route: "/points-advanced" },
    { id: "gift-points", label: "Gift Points", icon: Gift, route: "/gift-points" },
    { id: "achievements", label: "Achievements", icon: Trophy, route: "/achievements" },
    { id: "companion", label: "My Companion", icon: PawPrint, route: "/companion" },
    { id: "companion-multiplayer", label: "Companion Arena", icon: Swords, route: "/companion/multiplayer" },
    { id: "memecards", label: "Pet MemeCards", icon: Star, route: "/memecards" },
    { id: "companion-marketplace", label: "Pet Marketplace", icon: Store, route: "/companion/marketplace", keywords: ["apparel", "customization", "add-ons", "MemeCards", "minting", "pet exchange", "pet trading", "trading", "transfer", "breeding", "demo", "gated"], statusLabel: "Demo · gated" },
    { id: "pet-armory", label: "Pet Armory & Upgrades", icon: Swords, route: "/pet-marketplace", keywords: ["gear", "coins", "stats", "equipment"], statusLabel: "In-app coins" },
    { id: "pet-arena-studio", label: "Pet Arena Studio", icon: Sparkles, route: "/pet-arena-studio" },
    { id: "referrals", label: "Referrals", icon: Share2, route: "/referrals" },
    { id: "notifications", label: "Notifications", icon: Bell, route: "/notifications" },
  ] },
  { category: "PAYMENT & SUBSCRIPTION", items: [
    { id: "subscription", label: "Subscription Manager", icon: CreditCard, route: "/subscription" },
    { id: "subscription-info", label: "Plan Information", icon: BookOpen, route: "/subscription-info" },
    { id: "products", label: "Payment Products", icon: DollarSign, route: "/products" },
    { id: "checkout", label: "Checkout", icon: CreditCard, route: "/checkout" },
    { id: "stripe-checkout", label: "Stripe Checkout", icon: CreditCard, route: "/stripe-checkout" },
    { id: "pricing", label: "Pricing", icon: DollarSign, route: "/pricing" },
    { id: "payment-history", label: "Payment History", icon: BarChart3, route: "/payment-history" },
  ] },
  { category: "ANALYTICS & INSIGHTS", items: [
    { id: "analytics", label: "Analytics", icon: BarChart3, route: "/analytics" },
    { id: "live-metrics", label: "Live Metrics", icon: TrendingUp, route: "/live-metrics" },
  ] },
  { category: "INTEGRATIONS", items: [
    { id: "integrations", label: "Integrations", icon: Layers, route: "/integrations" },
    { id: "sidecar-studio", label: "Sidecar Studio", icon: Store, route: "/sidecar", keywords: ["Shopify", "creator", "publishing", "storefront"], statusLabel: "Setup gated" },
    { id: "api-keys", label: "API Keys", icon: Key, route: "/api-keys" },
    { id: "oauth-connections", label: "OAuth Connections", icon: Lock, route: "/oauth-connections" },
    { id: "connectivity-hub", label: "Connectivity Hub", icon: Globe, route: "/connectivity-hub" },
    { id: "platform-connections", label: "Platform Connections", icon: Globe, route: "/platform-connections" },
    { id: "social-apps", label: "Social Apps", icon: Users, route: "/social-apps" },
    { id: "cross-app", label: "Cross-App", icon: Share2, route: "/cross-app" },
  ] },
  { category: "CONTENT MANAGEMENT", items: [
    { id: "creator-catalog", label: "Creator Catalog", icon: Upload, route: "/creator-catalog" },
    { id: "stream-studio", label: "Stream Studio", icon: Sparkles, route: "/stream-studio" },
    { id: "storili-studio", label: "Storili Studio", icon: BookOpen, route: "/storili" },
    { id: "playlist-import", label: "Playlist Import", icon: Download, route: "/playlist-import" },
    { id: "mass-invite", label: "Mass Invite", icon: UserPlus, route: "/mass-invite" },
    { id: "rewards", label: "Connectivity Rewards", icon: Gift, route: "/rewards" },
  ] },
  { category: "DEVICE & MEDIA", items: [
    { id: "device-casting", label: "Device Casting", icon: Smartphone, route: "/device-casting" },
    { id: "casting", label: "Casting", icon: Share2, route: "/casting" },
    { id: "hearing-test", label: "Hearing Test", icon: Headphones, route: "/hearing-test" },
  ] },
  { category: "SYSTEM & SETTINGS", items: [
    { id: "account", label: "My Account", icon: UserRound, route: "/account" },
    { id: "settings", label: "Settings", icon: Settings, route: "/settings" },
    { id: "push-notifications", label: "Push Notifications", icon: Bell, route: "/push-notifications" },
    { id: "enhanced-features", label: "Enhanced Features", icon: Zap, route: "/enhanced-features" },
    { id: "license", label: "License Management", icon: Key, route: "/license", statusLabel: "Unavailable" },
  ] },
  { category: "GUIDES & LEGAL", items: [
    { id: "guide-watch-party", label: "Watch Party Guide", icon: BookOpen, route: "/learn/watch-party" },
    { id: "guide-music-queue", label: "Shared Music Queue Guide", icon: BookOpen, route: "/learn/shared-music-queue" },
    { id: "guide-social-streaming", label: "Social Streaming Guide", icon: BookOpen, route: "/learn/social-streaming" },
    { id: "guide-rewards", label: "Rewards Guide", icon: BookOpen, route: "/learn/streama-rewards" },
    { id: "privacy-policy", label: "Privacy Policy", icon: ShieldCheck, route: "/privacy-policy" },
    { id: "terms", label: "Terms & Conditions", icon: FileText, route: "/terms" },
  ] },
  { category: "ADMINISTRATION", items: [
    { id: "admin", label: "Admin Dashboard", icon: ShieldCheck, route: "/admin" },
    { id: "admin-users", label: "User Management", icon: Users, route: "/admin/users" },
    { id: "admin-system", label: "System Status", icon: ServerCog, route: "/admin/system" },
    { id: "admin-audit-logs", label: "Audit Logs", icon: FileText, route: "/admin/audit-logs" },
    { id: "admin-moderation", label: "Content Moderation", icon: ShieldCheck, route: "/admin/moderation" },
    { id: "admin-creator-catalog", label: "Creator Catalog Review", icon: Upload, route: "/admin/creator-catalog" },
    { id: "payment-analytics", label: "Payment Analytics", icon: BarChart3, route: "/payment-analytics" },
    { id: "ipfs-upload", label: "IPFS Upload", icon: Upload, route: "/ipfs-upload" },
    { id: "admin-licenses", label: "Admin License Portal", icon: Key, route: "/admin/licenses", statusLabel: "Unavailable" },
  ] },
  { category: "OWNER CONTROLS", items: [
    { id: "owner-services", label: "External Service Status", icon: ServerCog, route: "/admin/external-services", keywords: ["owner", "provider", "launch gates"] },
  ] },
];

export function getVisibleFeatureSections(access: FeatureAccess = NO_FEATURE_ACCESS, search = ""): FeatureNavigationSection[] {
  const query = search.trim().toLowerCase();
  return FEATURE_NAVIGATION.map(section => ({
    ...section,
    items: section.items.filter(item => {
      if (!canAccessFeatureRoute(item.route, access)) return false;
      const aliases = Object.entries(FEATURE_ROUTE_ALIASES).filter(([, canonical]) => canonical === item.route).map(([alias]) => alias);
      return !query || [section.category, item.label, item.id, item.route, ...(item.keywords ?? []), ...aliases].some(value => value.toLowerCase().includes(query));
    }),
  })).filter(section => section.items.length > 0);
}

export function getFavoriteFeatureItems(access: FeatureAccess, favoriteIds: ReadonlySet<string>): FeatureNavigationItem[] {
  return getVisibleFeatureSections(access).flatMap(section => section.items).filter(item => favoriteIds.has(item.id));
}

export function isFeatureRouteActive(route: string, currentPath: string): boolean {
  return route === (FEATURE_ROUTE_ALIASES[currentPath] ?? currentPath);
}

export function expandActiveFeatureSection(
  expanded: Set<string>,
  visibleSections: readonly FeatureNavigationSection[],
  currentPath: string,
): Set<string> {
  const activeSection = visibleSections.find(section =>
    section.items.some(item => isFeatureRouteActive(item.route, currentPath))
  )?.category;
  if (!activeSection || expanded.has(activeSection)) return expanded;
  return new Set([...expanded, activeSection]);
}
