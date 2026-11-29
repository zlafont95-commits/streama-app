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
 * Recommended Card Component
 * 
 * Displays recommended content with:
 * - Content image/thumbnail
 * - Title and description
 * - Play button
 * - Like/save button
 * - View count
 * - Hover effects
 */

import React, { useState } from 'react';
import { Play, Heart, Share2, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RecommendedCardProps {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  views?: number;
  duration?: number;
  type?: 'track' | 'playlist' | 'artist' | 'album' | 'video';
  onPlay?: () => void;
  onLike?: () => void;
  onShare?: () => void;
  isLiked?: boolean;
}

export default function RecommendedCard({
  id,
  title,
  subtitle,
  image,
  views,
  duration,
  type = 'track',
  onPlay,
  onLike,
  onShare,
  isLiked = false,
}: RecommendedCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [liked, setLiked] = useState(isLiked);

  const formatViews = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLike = () => {
    setLiked(!liked);
    onLike?.();
  };

  return (
    <div
      className="group relative bg-black/40 rounded-lg overflow-hidden border border-yellow-500/10 hover:border-yellow-500/30 transition-all duration-300 cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-video overflow-hidden bg-black/60">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Overlay */}
        {isHovered && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center gap-3">
            <Button
              size="icon"
              onClick={onPlay}
              className="bg-yellow-500 text-black hover:bg-yellow-600 rounded-full w-12 h-12"
              title="Play"
            >
              <Play className="w-5 h-5 fill-current" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={handleLike}
              className={`rounded-full w-12 h-12 ${
                liked
                  ? 'bg-yellow-500/30 text-yellow-400'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title={liked ? 'Unlike' : 'Like'}
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={onShare}
              className="bg-white/10 text-white hover:bg-white/20 rounded-full w-12 h-12"
              title="Share"
            >
              <Share2 className="w-5 h-5" />
            </Button>
          </div>
        )}

        {/* Duration Badge */}
        {duration && (
          <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs font-medium text-white">
            {formatDuration(duration)}
          </div>
        )}

        {/* Type Badge */}
        <div className="absolute top-2 left-2 bg-yellow-500 text-black px-2 py-1 rounded text-xs font-bold uppercase">
          {type}
        </div>
      </div>

      {/* Content Info */}
      <div className="p-3">
        <h3 className="font-semibold text-white text-sm line-clamp-2 mb-1">
          {title}
        </h3>
        {subtitle && (
          <p className="text-yellow-400/70 text-xs line-clamp-1 mb-2">
            {subtitle}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between text-xs text-yellow-400/60">
          {views && <span>{formatViews(views)} views</span>}
          {duration && <span>{formatDuration(duration)}</span>}
        </div>
      </div>

      {/* More Options */}
      {isHovered && (
        <Button
          size="icon"
          variant="ghost"
          className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-yellow-400 rounded-full w-8 h-8"
          title="More options"
        >
          <MoreVertical className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
}
