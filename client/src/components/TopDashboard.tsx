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

import { useState } from 'react';
import { useLocation } from 'wouter';
import { 
  Music, Video, Radio, ListMusic, Heart, History, 
  Users, MessageCircle, Trophy, Sparkles, Menu, X,
  Search, Bell, User
} from 'lucide-react';
import { Button } from './ui/button';

interface DashboardFeature {
  icon: any;
  label: string;
  path: string;
  color: string;
}

const features: DashboardFeature[] = [
  { icon: Music, label: 'Music', path: '/music', color: 'text-yellow-400' },
  { icon: Video, label: 'Videos', path: '/videos', color: 'text-red-400' },
  { icon: Radio, label: 'Podcasts', path: '/podcasts', color: 'text-purple-400' },
  { icon: ListMusic, label: 'Playlists', path: '/playlists', color: 'text-blue-400' },
  { icon: Heart, label: 'Liked', path: '/liked-songs', color: 'text-pink-400' },
  { icon: History, label: 'History', path: '/listening-history', color: 'text-green-400' },
  { icon: Users, label: 'Social', path: '/social-feed', color: 'text-orange-400' },
  { icon: MessageCircle, label: 'Chat', path: '/chat', color: 'text-cyan-400' },
  { icon: Trophy, label: 'Achievements', path: '/achievements', color: 'text-amber-400' },
];

export default function TopDashboard() {
  const [location, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {/* Top Dashboard Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-lg border-b border-yellow-500/30">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
              <Music className="w-6 h-6 text-black" />
            </div>
            <span className="text-xl font-bold text-yellow-400">Streama</span>
          </div>

          {/* Feature Icons - Hidden on mobile, shown on tablet+ */}
          <div className="hidden md:flex items-center gap-2 overflow-x-auto">
            {features.map((feature) => {
              const Icon = feature.icon;
              const isActive = location === feature.path;
              
              return (
                <button
                  key={feature.path}
                  onClick={() => setLocation(feature.path)}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                    isActive
                      ? 'bg-yellow-500/20 border border-yellow-500/50'
                      : 'hover:bg-yellow-500/10'
                  }`}
                  title={feature.label}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-yellow-400' : feature.color}`} />
                  <span className={`text-xs ${isActive ? 'text-yellow-400' : 'text-gray-400'}`}>
                    {feature.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {/* Search Icon */}
            <button
              onClick={() => setLocation('/search')}
              className="p-2 hover:bg-yellow-500/10 rounded-lg transition-colors"
              title="Search"
            >
              <Search className="w-5 h-5 text-yellow-400" />
            </button>

            {/* Notifications */}
            <button
              onClick={() => setLocation('/notifications')}
              className="p-2 hover:bg-yellow-500/10 rounded-lg transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-5 h-5 text-yellow-400" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* Points Badge */}
            <button
              onClick={() => setLocation('/points')}
              className="hidden sm:flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 rounded-full hover:from-yellow-500/30 hover:to-orange-500/30 transition-all"
            >
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-bold text-yellow-400">450</span>
            </button>

            {/* Profile */}
            <button
              onClick={() => setLocation('/settings')}
              className="p-2 hover:bg-yellow-500/10 rounded-lg transition-colors"
              title="Profile"
            >
              <User className="w-5 h-5 text-yellow-400" />
            </button>

            {/* Menu Toggle - Top Right */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 bg-gradient-to-br from-yellow-500/30 to-red-500/30 border-2 border-yellow-400/70 rounded-xl hover:from-yellow-500/50 hover:to-red-500/50 transition-all shadow-lg shadow-yellow-500/30"
              title="Menu"
            >
              {menuOpen ? (
                <X className="w-6 h-6 text-yellow-400" />
              ) : (
                <Menu className="w-6 h-6 text-yellow-400" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Feature Icons - Scrollable */}
        <div className="md:hidden flex items-center gap-2 px-4 pb-3 overflow-x-auto scrollbar-hide">
          {features.map((feature) => {
            const Icon = feature.icon;
            const isActive = location === feature.path;
            
            return (
              <button
                key={feature.path}
                onClick={() => setLocation(feature.path)}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-yellow-500/20 border border-yellow-500/50'
                    : 'hover:bg-yellow-500/10'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-yellow-400' : feature.color}`} />
                <span className={`text-xs ${isActive ? 'text-yellow-400' : 'text-gray-400'}`}>
                  {feature.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side Menu Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Side Menu - Slides from Right */}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-black/95 backdrop-blur-lg border-l border-yellow-500/30 z-50 transform transition-transform duration-300 ${
          menuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-6 h-full overflow-y-auto">
          {/* Menu Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-yellow-400">Menu</h2>
            <button
              onClick={() => setMenuOpen(false)}
              className="p-2 hover:bg-yellow-500/10 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-yellow-400" />
            </button>
          </div>

          {/* Menu Items */}
          <nav className="space-y-2">
            {features.map((feature) => {
              const Icon = feature.icon;
              const isActive = location === feature.path;
              
              return (
                <button
                  key={feature.path}
                  onClick={() => {
                    setLocation(feature.path);
                    setMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-yellow-500/40 to-orange-500/30 text-yellow-400 border border-yellow-400/50'
                      : 'bg-gradient-to-r from-yellow-500/20 to-orange-500/10 text-yellow-300 hover:from-yellow-500/30 hover:to-orange-500/20 hover:text-yellow-400 border border-yellow-500/30'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{feature.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Additional Menu Sections */}
          <div className="mt-6 pt-6 border-t border-yellow-500/30">
            <p className="text-yellow-500/50 text-xs uppercase tracking-wider mb-3">Settings</p>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setLocation('/subscription');
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-to-r from-yellow-500/20 to-orange-500/10 text-yellow-300 hover:from-yellow-500/30 hover:to-orange-500/20 hover:text-yellow-400 border border-yellow-500/30 transition-all"
              >
                <Sparkles className="w-5 h-5" />
                <span className="font-medium">Subscription</span>
              </button>
              <button
                onClick={() => {
                  setLocation('/settings');
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-to-r from-yellow-500/20 to-orange-500/10 text-yellow-300 hover:from-yellow-500/30 hover:to-orange-500/20 hover:text-yellow-400 border border-yellow-500/30 transition-all"
              >
                <User className="w-5 h-5" />
                <span className="font-medium">Profile & Settings</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
