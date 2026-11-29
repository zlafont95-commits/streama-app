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
 * Artist Card Component
 * 
 * Displays artist profile with:
 * - Artist image/avatar
 * - Artist name
 * - Follower count
 * - Follow button
 * - Top tracks preview
 */

import React, { useState } from 'react';
import { UserPlus, UserCheck, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ArtistCardProps {
  id: string;
  name: string;
  image: string;
  followers?: number;
  isFollowing?: boolean;
  onFollow?: () => void;
  onPlay?: () => void;
  topTrack?: string;
}

export default function ArtistCard({
  id,
  name,
  image,
  followers = 0,
  isFollowing = false,
  onFollow,
  onPlay,
  topTrack,
}: ArtistCardProps) {
  const [following, setFollowing] = useState(isFollowing);
  const [isHovered, setIsHovered] = useState(false);

  const formatFollowers = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  const handleFollow = () => {
    setFollowing(!following);
    onFollow?.();
  };

  return (
    <div
      className="group relative bg-gradient-to-b from-yellow-500/10 to-black/40 rounded-lg overflow-hidden border border-yellow-500/20 hover:border-yellow-500/40 transition-all duration-300 p-4 text-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Artist Image */}
      <div className="relative mb-4">
        <div className="relative w-24 h-24 mx-auto overflow-hidden rounded-full border-2 border-yellow-500/30 group-hover:border-yellow-500/60 transition-all">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        </div>

        {/* Play Button Overlay */}
        {isHovered && (
          <Button
            size="icon"
            onClick={onPlay}
            className="absolute bottom-0 right-0 bg-yellow-500 text-black hover:bg-yellow-600 rounded-full w-10 h-10"
            title="Play artist"
          >
            <Play className="w-4 h-4 fill-current" />
          </Button>
        )}
      </div>

      {/* Artist Name */}
      <h3 className="font-bold text-white text-lg mb-1 line-clamp-2">
        {name}
      </h3>

      {/* Followers */}
      <p className="text-yellow-400/70 text-sm mb-3">
        {formatFollowers(followers)} followers
      </p>

      {/* Top Track */}
      {topTrack && (
        <p className="text-yellow-400/50 text-xs mb-3 line-clamp-1">
          Top: {topTrack}
        </p>
      )}

      {/* Follow Button */}
      <Button
        onClick={handleFollow}
        className={`w-full transition-all ${
          following
            ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
            : 'bg-yellow-500 text-black hover:bg-yellow-600'
        }`}
      >
        {following ? (
          <>
            <UserCheck className="w-4 h-4 mr-2" />
            Following
          </>
        ) : (
          <>
            <UserPlus className="w-4 h-4 mr-2" />
            Follow
          </>
        )}
      </Button>
    </div>
  );
}
