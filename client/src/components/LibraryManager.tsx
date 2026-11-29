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
 * Library Manager Component
 * 
 * Manages user's music library:
 * - Liked songs
 * - Downloaded tracks
 * - Recently played
 * - Favorites
 * - Library statistics
 */

import React, { useState } from 'react';
import { Heart, Download, Clock, Star, Trash2, Share2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LibraryItem {
  id: string;
  title: string;
  artist: string;
  image?: string;
  duration: number;
  addedAt: Date;
  playCount?: number;
  isDownloaded?: boolean;
  isFavorite?: boolean;
}

interface LibraryManagerProps {
  items?: LibraryItem[];
  totalItems?: number;
  totalSize?: number;
  onPlay?: (id: string) => void;
  onRemove?: (id: string) => void;
  onDownload?: (id: string) => void;
  onShare?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  viewMode?: 'list' | 'grid';
}

export default function LibraryManager({
  items = [],
  totalItems = 0,
  totalSize = 0,
  onPlay,
  onRemove,
  onDownload,
  onShare,
  onToggleFavorite,
  viewMode = 'list',
}: LibraryManagerProps) {
  const [view, setView] = useState(viewMode);
  const [filter, setFilter] = useState<'all' | 'favorites' | 'downloaded' | 'recent'>('all');

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const filteredItems = items.filter((item) => {
    switch (filter) {
      case 'favorites':
        return item.isFavorite;
      case 'downloaded':
        return item.isDownloaded;
      case 'recent':
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return item.addedAt > weekAgo;
      default:
        return true;
    }
  });

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-4">Your Library</h2>
        
        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <div className="text-2xl font-bold text-yellow-400">{totalItems}</div>
            <div className="text-sm text-yellow-400/60">Total Tracks</div>
          </div>
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <div className="text-2xl font-bold text-yellow-400">{formatSize(totalSize)}</div>
            <div className="text-sm text-yellow-400/60">Library Size</div>
          </div>
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <div className="text-2xl font-bold text-yellow-400">
              {items.filter((i) => i.isFavorite).length}
            </div>
            <div className="text-sm text-yellow-400/60">Favorites</div>
          </div>
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <div className="text-2xl font-bold text-yellow-400">
              {items.filter((i) => i.isDownloaded).length}
            </div>
            <div className="text-sm text-yellow-400/60">Downloaded</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          {(['all', 'favorites', 'downloaded', 'recent'] as const).map((f) => (
            <Button
              key={f}
              onClick={() => setFilter(f)}
              variant={filter === f ? 'default' : 'outline'}
              className={
                filter === f
                  ? 'bg-yellow-500 text-black'
                  : 'border-yellow-500/20 text-yellow-400 hover:border-yellow-500/40'
              }
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Items List */}
      <div className="space-y-2">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className="p-4 bg-black/40 border border-yellow-500/10 rounded-lg hover:border-yellow-500/30 transition-all flex items-center justify-between group"
            >
              {/* Item Info */}
              <div className="flex-1 flex items-center gap-4">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-12 h-12 rounded object-cover"
                  />
                )}
                <div className="flex-1">
                  <h3 className="font-semibold text-white">{item.title}</h3>
                  <p className="text-sm text-yellow-400/60">{item.artist}</p>
                </div>
              </div>

              {/* Duration & Play Count */}
              <div className="hidden md:flex items-center gap-4 text-sm text-yellow-400/60">
                {item.playCount && (
                  <span className="flex items-center gap-1">
                    <Play className="w-3 h-3" />
                    {item.playCount}
                  </span>
                )}
                <span>{formatDuration(item.duration)}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onPlay?.(item.id)}
                  className="text-yellow-400/60 hover:text-yellow-400"
                >
                  <Play className="w-4 h-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onToggleFavorite?.(item.id)}
                  className={
                    item.isFavorite
                      ? 'text-yellow-400'
                      : 'text-yellow-400/60 hover:text-yellow-400'
                  }
                >
                  <Heart className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onDownload?.(item.id)}
                  className={
                    item.isDownloaded
                      ? 'text-yellow-400'
                      : 'text-yellow-400/60 hover:text-yellow-400'
                  }
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onShare?.(item.id)}
                  className="text-yellow-400/60 hover:text-yellow-400"
                >
                  <Share2 className="w-4 h-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onRemove?.(item.id)}
                  className="text-red-400/60 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <Heart className="w-12 h-12 text-yellow-400/30 mx-auto mb-3" />
            <p className="text-yellow-400/60">
              {filter === 'all'
                ? 'Your library is empty. Add some tracks!'
                : `No ${filter} items yet.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
