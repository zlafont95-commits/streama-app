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
 * Playlist Card Component
 * 
 * Displays playlist with:
 * - Playlist cover image
 * - Playlist name
 * - Track count
 * - Creator info
 * - Play button
 * - Add to library button
 */

import React, { useState } from 'react';
import { Play, Plus, Heart, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PlaylistCardProps {
  id: string;
  name: string;
  image: string;
  trackCount?: number;
  creator?: string;
  followers?: number;
  onPlay?: () => void;
  onAddToLibrary?: () => void;
  onShare?: () => void;
  isInLibrary?: boolean;
}

export default function PlaylistCard({
  id,
  name,
  image,
  trackCount = 0,
  creator,
  followers = 0,
  onPlay,
  onAddToLibrary,
  onShare,
  isInLibrary = false,
}: PlaylistCardProps) {
  const [inLibrary, setInLibrary] = useState(isInLibrary);
  const [isHovered, setIsHovered] = useState(false);

  const formatCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  const handleAddToLibrary = () => {
    setInLibrary(!inLibrary);
    onAddToLibrary?.();
  };

  return (
    <div
      className="group relative bg-black/40 rounded-lg overflow-hidden border border-yellow-500/10 hover:border-yellow-500/30 transition-all duration-300 cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-black/60">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Overlay */}
        {isHovered && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center gap-2">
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
              onClick={handleAddToLibrary}
              className={`rounded-full w-12 h-12 ${
                inLibrary
                  ? 'bg-yellow-500/30 text-yellow-400'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title={inLibrary ? 'Remove from library' : 'Add to library'}
            >
              <Heart className={`w-5 h-5 ${inLibrary ? 'fill-current' : ''}`} />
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

        {/* Track Count Badge */}
        <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs font-medium text-white">
          {trackCount} tracks
        </div>
      </div>

      {/* Playlist Info */}
      <div className="p-3">
        <h3 className="font-semibold text-white text-sm line-clamp-2 mb-1">
          {name}
        </h3>

        {creator && (
          <p className="text-yellow-400/70 text-xs line-clamp-1 mb-2">
            by {creator}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between text-xs text-yellow-400/60">
          <span>{trackCount} songs</span>
          {followers > 0 && <span>{formatCount(followers)} followers</span>}
        </div>
      </div>
    </div>
  );
}
