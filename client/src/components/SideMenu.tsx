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
 * Last Updated: April 17, 2026
 */

/**
 * Persistent Side Menu Component
 * Provides smooth scroll navigation and menu access across all pages
 */

import React, { useState, useEffect } from 'react';
import { 
  ChevronUp, ChevronDown, Menu, X, Home as HomeIcon, Music, Video, 
  Heart, Zap, Award, History, Users, TrendingUp, Settings, LogOut,
  Key, Import, Bell, Link as LinkIcon, Globe, MapPin, Gift, Wifi,
  MessageCircle, VideoIcon, Tv, Headphones
} from 'lucide-react';
import { Link, useLocation } from 'wouter';

interface SideMenuProps {
  activeView?: string;
  onNavigate?: (route: string) => void;
}

const SideMenu: React.FC<SideMenuProps> = ({ activeView = '', onNavigate = () => {} }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showScrollButtons, setShowScrollButtons] = useState(false);
  const [location] = useLocation();

  const menuItems = [
    { name: 'Dashboard', icon: HomeIcon, route: 'dashboard' },
    { name: 'Music', icon: Music, route: 'music' },
    { name: 'Videos', icon: Video, route: 'videos' },
    { name: 'Liked Songs', icon: Heart, route: 'likes' },
    { name: 'Tasks & Rewards', icon: Zap, route: 'tasks' },
    { name: 'Achievements', icon: Award, route: 'achievements' },
    { name: 'History', icon: History, route: 'history' },
    { name: 'Friends', icon: Users, route: 'friends' },
    { name: 'Trending', icon: TrendingUp, route: 'trending' },
    { name: 'Settings', icon: Settings, route: 'settings' },
  ];

  const coreFeatures = [
    { name: 'Discover', icon: Globe, path: '/discover' },
    { name: 'Playlists', icon: Music, path: '/playlists' },
    { name: 'Videos', icon: VideoIcon, path: '/videos' },
    { name: 'Liked Songs', icon: Heart, path: '/liked-songs' },
    { name: 'Listening History', icon: History, path: '/listening-history' },
    { name: 'Device Casting', icon: Headphones, path: '/device-casting' },
    { name: 'Streaming Groups', icon: Users, path: '/streaming-groups' },
    { name: 'Social Feed', icon: TrendingUp, path: '/social-feed' },
    { name: 'Achievements', icon: Award, path: '/achievements' },
    { name: 'Connectivity Hub', icon: Wifi, path: '/connectivity-hub' },
    { name: 'Messages', icon: MessageCircle, path: '/messages' },
    { name: 'Group Chat', icon: Users, path: '/cross-platform-chat' },
    { name: 'Watch Party', icon: Tv, path: '/watch-party' },
    { name: 'AI Pet & Armory', icon: Award, path: '/pet-marketplace' },
    { name: 'MemeCards & Arena', icon: TrendingUp, path: '/pet-arena' },
    { name: 'Gift Points', icon: Gift, path: '/gift-points', highlight: true },
  ];

  const quickLinks = [
    { name: 'OAuth Connect', icon: LinkIcon, path: '/oauth-connections' },
    { name: 'API Keys', icon: Key, path: '/api-keys' },
    { name: 'Import Playlists', icon: Import, path: '/playlist-import' },
    { name: 'Push Notifications', icon: Bell, path: '/push-notifications' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollButtons(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
  };

  const handleMenuItemClick = (route: string) => {
    onNavigate(route);
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-4 top-20 z-40 p-3 rounded-full bg-gradient-to-br from-yellow-500/30 to-yellow-600/20 border border-yellow-500/50 hover:border-yellow-400 shadow-lg hover:shadow-yellow-500/50 transition-all duration-300 hover:scale-110"
        title="Toggle menu"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-yellow-400" />
        ) : (
          <Menu className="w-6 h-6 text-yellow-400" />
        )}
      </button>

      {/* Side Menu Panel */}
      <div
        className={`fixed left-0 top-0 h-screen w-64 bg-black/80 backdrop-blur-xl border-r border-yellow-500/30 shadow-2xl shadow-yellow-500/20 z-30 transition-transform duration-300 overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Menu Header */}
        <div className="sticky top-0 bg-black/90 backdrop-blur-xl border-b border-yellow-500/30 p-4 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Music className="w-6 h-6 text-yellow-400" />
              <span className="text-lg font-bold text-yellow-400">Streama</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-yellow-500/20 rounded-lg transition"
            >
              <X className="w-5 h-5 text-yellow-400" />
            </button>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.route}
              onClick={() => handleMenuItemClick(item.route)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activeView === item.route
                  ? 'bg-yellow-500/30 text-yellow-400 border-l-4 border-yellow-400 shadow-lg shadow-yellow-500/20'
                  : 'text-yellow-300/70 hover:bg-yellow-500/10 hover:text-yellow-400'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </button>
          ))}
        </nav>

        {/* Divider */}
        <div className="my-4 mx-4 border-t border-yellow-500/20" />

        {/* Core Features - Highlighted */}
        <div className="px-4 mb-4">
          <p className="text-yellow-500/50 text-xs uppercase tracking-wider mb-2">Core Features</p>
          <div className="space-y-1">
            {coreFeatures.map((link) => (
              <Link key={link.path} href={link.path}>
                <div
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer ${
                    location === link.path
                      ? 'bg-gradient-to-r from-yellow-500/40 to-orange-500/30 text-yellow-400 border border-yellow-400/50'
                      : 'bg-gradient-to-r from-yellow-500/20 to-orange-500/10 text-yellow-300 hover:from-yellow-500/30 hover:to-orange-500/20 hover:text-yellow-400 border border-yellow-500/30'
                  }`}
                >
                  <link.icon className="w-5 h-5" />
                  <span className="font-medium">{link.name}</span>
                  {link.highlight && (
                    <span className="ml-auto px-2 py-0.5 bg-yellow-400 text-black text-xs font-bold rounded-full">NEW</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="my-4 mx-4 border-t border-yellow-500/20" />

        {/* Quick Links */}
        <div className="px-4 mb-4">
          <p className="text-yellow-500/50 text-xs uppercase tracking-wider mb-2">Quick Access</p>
          <div className="space-y-1">
            {quickLinks.map((link) => (
              <Link key={link.path} href={link.path}>
                <div
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 cursor-pointer ${
                    location === link.path
                      ? 'bg-yellow-500/30 text-yellow-400'
                      : 'text-yellow-300/70 hover:bg-yellow-500/10 hover:text-yellow-400'
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{link.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-yellow-300/70 hover:bg-yellow-500/10 hover:text-yellow-400 transition-all duration-200">
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400/70 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>

      {/* Scroll Navigation Buttons */}
      {showScrollButtons && (
        <div className="fixed right-4 bottom-4 z-40 flex flex-col gap-2">
          <button
            onClick={scrollToTop}
            className="p-3 rounded-full bg-gradient-to-br from-yellow-500/30 to-yellow-600/20 border border-yellow-500/50 hover:border-yellow-400 shadow-lg hover:shadow-yellow-500/50 transition-all duration-300 hover:scale-110 text-yellow-400"
            title="Scroll to top"
          >
            <ChevronUp className="w-6 h-6" />
          </button>
          <button
            onClick={scrollToBottom}
            className="p-3 rounded-full bg-gradient-to-br from-yellow-500/30 to-yellow-600/20 border border-yellow-500/50 hover:border-yellow-400 shadow-lg hover:shadow-yellow-500/50 transition-all duration-300 hover:scale-110 text-yellow-400"
            title="Scroll to bottom"
          >
            <ChevronDown className="w-6 h-6" />
          </button>
        </div>
      )}

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-20"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default SideMenu;
