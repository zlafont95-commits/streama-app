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
 * Listening Stats Component
 * 
 * Displays user's listening statistics:
 * - Total listening time
 * - Top artists and tracks
 * - Genre breakdown
 * - Listening trends
 * - Listening patterns by time of day
 */

import React, { useState } from 'react';
import { BarChart3, TrendingUp, Music, Clock, Calendar, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TopItem {
  id: string;
  name: string;
  count: number;
  percentage: number;
  image?: string;
}

interface ListeningStatsProps {
  totalListeningTime?: number;
  topArtists?: TopItem[];
  topTracks?: TopItem[];
  topGenres?: TopItem[];
  listeningStreak?: number;
  averageDaily?: number;
  peakHour?: number;
}

export default function ListeningStats({
  totalListeningTime = 0,
  topArtists = [],
  topTracks = [],
  topGenres = [],
  listeningStreak = 0,
  averageDaily = 0,
  peakHour = 0,
}: ListeningStatsProps) {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year' | 'alltime'>('month');

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours < 24) return `${hours}h ${mins}m`;
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  };

  const getHourLabel = (hour: number) => {
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
  };

  return (
    <div className="w-full space-y-6">
      {/* Time Range Selector */}
      <div className="flex gap-2 flex-wrap">
        {(['week', 'month', 'year', 'alltime'] as const).map((range) => (
          <Button
            key={range}
            onClick={() => setTimeRange(range)}
            variant={timeRange === range ? 'default' : 'outline'}
            className={
              timeRange === range
                ? 'bg-yellow-500 text-black'
                : 'border-yellow-500/20 text-yellow-400'
            }
          >
            {range === 'alltime' ? 'All Time' : range.charAt(0).toUpperCase() + range.slice(1)}
          </Button>
        ))}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Listening Time */}
        <div className="p-4 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-yellow-400" />
            <span className="text-sm text-yellow-400/60">Total Listening</span>
          </div>
          <div className="text-3xl font-bold text-yellow-400">
            {formatTime(totalListeningTime)}
          </div>
        </div>

        {/* Listening Streak */}
        <div className="p-4 bg-gradient-to-br from-red-500/20 to-pink-500/20 border border-red-500/30 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-red-400" />
            <span className="text-sm text-red-400/60">Listening Streak</span>
          </div>
          <div className="text-3xl font-bold text-red-400">
            {listeningStreak} days
          </div>
        </div>

        {/* Average Daily */}
        <div className="p-4 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-blue-400/60">Daily Average</span>
          </div>
          <div className="text-3xl font-bold text-blue-400">
            {formatTime(averageDaily)}
          </div>
        </div>

        {/* Peak Hour */}
        <div className="p-4 bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            <span className="text-sm text-purple-400/60">Peak Hour</span>
          </div>
          <div className="text-3xl font-bold text-purple-400">
            {getHourLabel(peakHour)}
          </div>
        </div>
      </div>

      {/* Top Artists */}
      <div className="p-4 bg-black/40 border border-yellow-500/10 rounded-lg">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Music className="w-5 h-5 text-yellow-400" />
          Top Artists
        </h3>
        <div className="space-y-3">
          {topArtists.length > 0 ? (
            topArtists.map((artist, idx) => (
              <div key={artist.id} className="flex items-center gap-3">
                <span className="text-sm font-bold text-yellow-400 w-6">#{idx + 1}</span>
                {artist.image && (
                  <img
                    src={artist.image}
                    alt={artist.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white line-clamp-1">{artist.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-black/60 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-yellow-500 to-orange-500"
                      style={{ width: `${artist.percentage}%` }}
                    />
                  </div>
                  <span className="text-xs text-yellow-400/60 w-10 text-right">
                    {artist.count}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-yellow-400/60 text-sm">No data yet</p>
          )}
        </div>
      </div>

      {/* Top Tracks */}
      <div className="p-4 bg-black/40 border border-yellow-500/10 rounded-lg">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-yellow-400" />
          Top Tracks
        </h3>
        <div className="space-y-2">
          {topTracks.length > 0 ? (
            topTracks.map((track, idx) => (
              <div
                key={track.id}
                className="p-2 bg-black/60 rounded hover:bg-black/80 transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-white line-clamp-1">
                    #{idx + 1} {track.name}
                  </span>
                  <span className="text-xs text-yellow-400/60">{track.count} plays</span>
                </div>
                <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-yellow-500 to-orange-500"
                    style={{ width: `${track.percentage}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="text-yellow-400/60 text-sm">No data yet</p>
          )}
        </div>
      </div>

      {/* Top Genres */}
      <div className="p-4 bg-black/40 border border-yellow-500/10 rounded-lg">
        <h3 className="text-lg font-semibold text-white mb-4">Genre Breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {topGenres.length > 0 ? (
            topGenres.map((genre) => (
              <div
                key={genre.id}
                className="p-3 bg-black/60 rounded-lg text-center hover:bg-black/80 transition-colors"
              >
                <div className="text-2xl font-bold text-yellow-400 mb-1">
                  {genre.percentage}%
                </div>
                <p className="text-sm text-yellow-400/70 line-clamp-2">{genre.name}</p>
              </div>
            ))
          ) : (
            <p className="col-span-full text-yellow-400/60 text-sm text-center">
              No data yet
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
