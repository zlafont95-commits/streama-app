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
 * User Profile Component
 * 
 * Displays user profile with:
 * - Profile picture
 * - User name and bio
 * - Follower/Following counts
 * - Statistics (playlists, liked songs, etc.)
 * - Action buttons (follow, message, share)
 */

import React, { useState } from 'react';
import { UserPlus, UserCheck, MessageCircle, Share2, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface UserProfileProps {
  id: string;
  name: string;
  avatar: string;
  bio?: string;
  followers?: number;
  following?: number;
  playlists?: number;
  likedSongs?: number;
  isFollowing?: boolean;
  isOwnProfile?: boolean;
  onFollow?: () => void;
  onMessage?: () => void;
  onShare?: () => void;
  onEdit?: () => void;
}

export default function UserProfile({
  id,
  name,
  avatar,
  bio,
  followers = 0,
  following = 0,
  playlists = 0,
  likedSongs = 0,
  isFollowing = false,
  isOwnProfile = false,
  onFollow,
  onMessage,
  onShare,
  onEdit,
}: UserProfileProps) {
  const [isFollowingState, setIsFollowingState] = useState(isFollowing);

  const handleFollow = () => {
    setIsFollowingState(!isFollowingState);
    onFollow?.();
  };

  const formatCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Profile Header */}
      <div className="relative bg-gradient-to-b from-yellow-500/20 to-black/40 rounded-lg overflow-hidden border border-yellow-500/20 p-6 mb-6">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 via-transparent to-transparent opacity-50" />

        <div className="relative z-10">
          {/* Profile Picture and Info */}
          <div className="flex items-start gap-6 mb-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-yellow-500/40 bg-black/60">
                <img
                  src={avatar}
                  alt={name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* User Info */}
            <div className="flex-1 pt-2">
              <h1 className="text-3xl font-bold text-white mb-2">{name}</h1>
              {bio && (
                <p className="text-yellow-400/70 mb-4 line-clamp-3">{bio}</p>
              )}

              {/* Stats */}
              <div className="flex gap-6 mb-4">
                <div>
                  <div className="text-2xl font-bold text-yellow-400">
                    {formatCount(followers)}
                  </div>
                  <div className="text-sm text-yellow-400/60">Followers</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-400">
                    {formatCount(following)}
                  </div>
                  <div className="text-sm text-yellow-400/60">Following</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-400">
                    {formatCount(playlists)}
                  </div>
                  <div className="text-sm text-yellow-400/60">Playlists</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-400">
                    {formatCount(likedSongs)}
                  </div>
                  <div className="text-sm text-yellow-400/60">Liked Songs</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {isOwnProfile ? (
                  <Button
                    onClick={onEdit}
                    className="bg-yellow-500 text-black hover:bg-yellow-600"
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                ) : (
                  <>
                  <Button
                    onClick={handleFollow}
                    className={`transition-all ${
                      isFollowingState
                        ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
                        : 'bg-yellow-500 text-black hover:bg-yellow-600'
                    }`}
                  >
                    {isFollowingState ? (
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
                    <Button
                      onClick={onMessage}
                      variant="outline"
                      className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Message
                    </Button>
                    <Button
                      onClick={onShare}
                      variant="outline"
                      className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
                    >
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
