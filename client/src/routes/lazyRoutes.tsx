/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Lazy-loaded routes for code splitting
 */

import React from 'react';

// Lazy load all pages for code splitting
const Achievements = React.lazy(() => import('@/pages/Achievements'));
const ActiveUsers = React.lazy(() => import('@/pages/ActiveUsers'));
const Analytics = React.lazy(() => import('@/pages/Analytics'));
const Chat = React.lazy(() => import('@/pages/Chat'));
const Discover = React.lazy(() => import('@/pages/Discover'));
const FriendSync = React.lazy(() => import('@/pages/FriendSync'));
const GiftPoints = React.lazy(() => import('@/pages/GiftPoints'));
const GroupChat = React.lazy(() => import('@/pages/GroupChat'));
const History = React.lazy(() => import('@/pages/ListeningHistory'));
const LikedSongs = React.lazy(() => import('@/pages/LikedSongs'));
const ListeningActivity = React.lazy(() => import('@/pages/ListeningActivity'));
const LiveChat = React.lazy(() => import('@/pages/LiveChat'));
const Messages = React.lazy(() => import('@/pages/Messages'));
const Music = React.lazy(() => import('@/pages/Music'));
const Notifications = React.lazy(() => import('@/pages/Notifications'));
const Playlists = React.lazy(() => import('@/pages/Playlists'));
const Podcasts = React.lazy(() => import('@/pages/Podcasts'));
const PointsDashboard = React.lazy(() => import('@/pages/PointsDashboard'));
const Referrals = React.lazy(() => import('@/pages/Referrals'));
const Settings = React.lazy(() => import('@/pages/Settings'));
const SocialFeed = React.lazy(() => import('@/pages/SocialFeed'));
const SocialHub = React.lazy(() => import('@/pages/SocialHub'));
const Videos = React.lazy(() => import('@/pages/Videos'));

export const lazyRoutes = {
  Achievements,
  ActiveUsers,
  Analytics,
  Chat,
  Discover,
  FriendSync,
  GiftPoints,
  GroupChat,
  History,
  LikedSongs,
  ListeningActivity,
  LiveChat,
  Messages,
  Music,
  Notifications,
  Playlists,
  Podcasts,
  PointsDashboard,
  Referrals,
  Settings,
  SocialFeed,
  SocialHub,
  Videos,
};

export type LazyRouteKey = keyof typeof lazyRoutes;
