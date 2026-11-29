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
 * Discovery Engine Component
 * 
 * Provides advanced content discovery:
 * - Personalized recommendations
 * - Trending content
 * - New releases
 * - Genre-based discovery
 * - Mood-based playlists
 * - Time-based recommendations
 */

import React, { useState } from 'react';
import { Sparkles, TrendingUp, Zap, Calendar, Smile, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DiscoveryItem {
  id: string;
  title: string;
  type: 'track' | 'playlist' | 'artist' | 'album';
  image?: string;
  reason?: string;
  score?: number;
}

interface DiscoveryEngineProps {
  recommendations?: DiscoveryItem[];
  trending?: DiscoveryItem[];
  newReleases?: DiscoveryItem[];
  onItemClick?: (id: string) => void;
  onRefresh?: () => void;
}

const MOODS = [
  { id: 'happy', name: 'Happy', icon: '😊', color: 'from-yellow-500 to-orange-500' },
  { id: 'sad', name: 'Sad', icon: '😢', color: 'from-blue-500 to-purple-500' },
  { id: 'energetic', name: 'Energetic', icon: '⚡', color: 'from-red-500 to-pink-500' },
  { id: 'calm', name: 'Calm', icon: '😌', color: 'from-green-500 to-teal-500' },
  { id: 'focused', name: 'Focused', icon: '🎯', color: 'from-indigo-500 to-blue-500' },
  { id: 'party', name: 'Party', icon: '🎉', color: 'from-pink-500 to-rose-500' },
];

const TIME_PERIODS = [
  { id: 'now', name: 'Right Now', icon: Radio },
  { id: 'today', name: 'Today', icon: Calendar },
  { id: 'week', name: 'This Week', icon: TrendingUp },
  { id: 'month', name: 'This Month', icon: Sparkles },
];

export default function DiscoveryEngine({
  recommendations = [],
  trending = [],
  newReleases = [],
  onItemClick,
  onRefresh,
}: DiscoveryEngineProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('now');
  const [discoveryMode, setDiscoveryMode] = useState<'recommended' | 'trending' | 'new'>('recommended');

  const getDiscoveryItems = () => {
    switch (discoveryMode) {
      case 'trending':
        return trending;
      case 'new':
        return newReleases;
      default:
        return recommendations;
    }
  };

  const items = getDiscoveryItems();

  return (
    <div className="w-full space-y-6">
      {/* Discovery Modes */}
      <div className="flex gap-2 flex-wrap">
        <Button
          onClick={() => setDiscoveryMode('recommended')}
          variant={discoveryMode === 'recommended' ? 'default' : 'outline'}
          className={
            discoveryMode === 'recommended'
              ? 'bg-yellow-500 text-black'
              : 'border-yellow-500/20 text-yellow-400'
          }
        >
          <Sparkles className="w-4 h-4 mr-2" />
          For You
        </Button>
        <Button
          onClick={() => setDiscoveryMode('trending')}
          variant={discoveryMode === 'trending' ? 'default' : 'outline'}
          className={
            discoveryMode === 'trending'
              ? 'bg-yellow-500 text-black'
              : 'border-yellow-500/20 text-yellow-400'
          }
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          Trending
        </Button>
        <Button
          onClick={() => setDiscoveryMode('new')}
          variant={discoveryMode === 'new' ? 'default' : 'outline'}
          className={
            discoveryMode === 'new'
              ? 'bg-yellow-500 text-black'
              : 'border-yellow-500/20 text-yellow-400'
          }
        >
          <Zap className="w-4 h-4 mr-2" />
          New Releases
        </Button>
        <Button
          onClick={onRefresh}
          variant="outline"
          className="ml-auto border-yellow-500/20 text-yellow-400 hover:border-yellow-500/40"
        >
          Refresh
        </Button>
      </div>

      {/* Mood Selection */}
      <div className="p-4 bg-black/40 border border-yellow-500/10 rounded-lg">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <Smile className="w-5 h-5 text-yellow-400" />
          What's Your Mood?
        </h3>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {MOODS.map((mood) => (
            <button
              key={mood.id}
              onClick={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
              className={`p-3 rounded-lg transition-all text-center font-medium text-sm ${
                selectedMood === mood.id
                  ? `bg-gradient-to-br ${mood.color} text-white shadow-lg`
                  : 'bg-black/60 border border-yellow-500/20 text-yellow-400 hover:border-yellow-500/40'
              }`}
            >
              <div className="text-2xl mb-1">{mood.icon}</div>
              <div className="text-xs">{mood.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Time Period Selection */}
      <div className="p-4 bg-black/40 border border-yellow-500/10 rounded-lg">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-yellow-400" />
          Time Period
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {TIME_PERIODS.map((period) => {
            const Icon = period.icon;
            return (
              <button
                key={period.id}
                onClick={() => setSelectedPeriod(period.id)}
                className={`p-3 rounded-lg transition-all flex items-center justify-center gap-2 font-medium text-sm ${
                  selectedPeriod === period.id
                    ? 'bg-yellow-500 text-black'
                    : 'bg-black/60 border border-yellow-500/20 text-yellow-400 hover:border-yellow-500/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                {period.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Discovery Items Grid */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-4">
          {discoveryMode === 'recommended'
            ? 'Recommended For You'
            : discoveryMode === 'trending'
            ? 'Trending Now'
            : 'New Releases'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.length > 0 ? (
            items.map((item) => (
              <button
                key={item.id}
                onClick={() => onItemClick?.(item.id)}
                className="p-4 bg-black/40 border border-yellow-500/10 rounded-lg hover:border-yellow-500/30 transition-all text-left group"
              >
                {item.image && (
                  <div className="mb-3 overflow-hidden rounded-lg">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-32 object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                )}
                <h4 className="font-semibold text-white line-clamp-2 mb-1">
                  {item.title}
                </h4>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-yellow-400/60 uppercase">
                    {item.type}
                  </span>
                  {item.score && (
                    <span className="text-xs text-yellow-400 font-medium">
                      {Math.round(item.score * 100)}% match
                    </span>
                  )}
                </div>
                {item.reason && (
                  <p className="text-xs text-yellow-400/50 mt-2 line-clamp-1">
                    {item.reason}
                  </p>
                )}
              </button>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <Sparkles className="w-12 h-12 text-yellow-400/30 mx-auto mb-3" />
              <p className="text-yellow-400/60">No discoveries yet. Try adjusting your filters!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
