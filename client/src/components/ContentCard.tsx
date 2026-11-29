/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Unauthorized access, use, modification, reproduction, or distribution is
 * prohibited without the explicit written permission of Zachary Lafontaine.
 * For licensing inquiries, contact: zlafont95@gmail.com
 */

import React from 'react';
import { Play, Heart, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { GridItemType } from '@/types/grid';

interface ContentCardProps {
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  type: GridItemType;
  views?: number;
  duration?: number;
  accentColor?: 'yellow' | 'purple' | 'cyan' | 'pink' | 'green' | 'orange';
  onPlay?: () => void;
  onLike?: () => void;
  onMore?: () => void;
}

const ACCENT_COLORS = {
  yellow: 'from-yellow-500/35 to-amber-600/35 hover:from-yellow-500/55 hover:to-amber-600/55',
  purple: 'from-purple-500/35 to-violet-600/35 hover:from-purple-500/55 hover:to-violet-600/55',
  cyan: 'from-cyan-500/35 to-sky-600/35 hover:from-cyan-500/55 hover:to-sky-600/55',
  pink: 'from-pink-500/35 to-rose-600/35 hover:from-pink-500/55 hover:to-rose-600/55',
  green: 'from-emerald-500/35 to-green-600/35 hover:from-emerald-500/55 hover:to-green-600/55',
  orange: 'from-orange-500/35 to-amber-600/35 hover:from-orange-500/55 hover:to-amber-600/55',
};

const ACCENT_BADGES = {
  yellow: 'bg-yellow-300',
  purple: 'bg-purple-300',
  cyan: 'bg-cyan-300',
  pink: 'bg-pink-300',
  green: 'bg-emerald-300',
  orange: 'bg-orange-300',
};

const formatNumber = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
};

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export default function ContentCard({
  title,
  subtitle,
  image,
  type,
  views,
  duration,
  accentColor = 'yellow',
  onPlay,
  onLike,
  onMore,
}: ContentCardProps) {
  const [isHovered, setIsHovered] = React.useState(false);

  const handleLike = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (!onLike) return;
    onLike();
  };

  return (
    <article
      className="glass-card glass-interactive group cursor-pointer rounded-2xl p-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative mb-3 aspect-video overflow-hidden rounded-xl border border-white/10 bg-black/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
        {image ? (
          <img
            src={image}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.055]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 px-4 text-center text-sm font-medium text-white/70">
            Artwork unavailable
          </div>
        )}

        {isHovered && (onPlay || onLike || onMore) && (
          <div className={`absolute inset-0 flex items-center justify-center gap-3 bg-gradient-to-br ${ACCENT_COLORS[accentColor]} backdrop-blur-[2px] transition-all duration-300`}>
            {onPlay && <Button
                size="icon"
                className="h-12 w-12 rounded-full border border-white/70 bg-white/95 text-black shadow-[0_10px_30px_rgba(0,0,0,0.28)] hover:bg-white"
                onClick={event => {
                  event.stopPropagation();
                  onPlay();
                }}
              >
                <Play className="ml-0.5 h-5 w-5" />
              </Button>}
            {onLike && <Button size="icon" variant="ghost" className="h-12 w-12 rounded-full border border-white/50 bg-black/10 text-white/80 hover:border-white hover:bg-white/10 hover:text-white" onClick={handleLike}>
                <Heart className="h-5 w-5" />
              </Button>}
            {onMore && <Button
                size="icon"
                variant="ghost"
                className="h-12 w-12 rounded-full border border-white/50 bg-black/10 text-white/80 hover:border-white hover:bg-white/10 hover:text-white"
                onClick={event => {
                  event.stopPropagation();
                  onMore();
                }}
              >
                <MoreVertical className="h-5 w-5" />
              </Button>}
          </div>
        )}

        {duration && (
          <div className="absolute bottom-2 right-2 rounded-md border border-white/10 bg-black/70 px-2 py-1 text-xs font-semibold text-white backdrop-blur-md">
            {formatDuration(duration)}
          </div>
        )}

        <div className={`absolute left-2 top-2 rounded-md border border-black/10 px-2 py-1 text-[10px] font-black tracking-wide text-black shadow-sm ${ACCENT_BADGES[accentColor]}`}>
          {type.toUpperCase()}
        </div>
      </div>

      <div className="px-1 pb-1">
        <h3 className="line-clamp-2 text-sm font-bold tracking-tight text-white transition-colors group-hover:text-yellow-200">
          {title}
        </h3>
        {subtitle && <p className="mt-1 line-clamp-1 text-xs text-white/60">{subtitle}</p>}
        {views && (
          <div className="mt-2 flex items-center gap-2 text-xs text-white/50">
            <span>{formatNumber(views)} views</span>
            {duration && <span>•</span>}
            {duration && <span>{formatDuration(duration)}</span>}
          </div>
        )}
      </div>
    </article>
  );
}
