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
 * Genre Filter Component
 * 
 * Displays genre filter options with:
 * - Genre selection
 * - Multi-select support
 * - Genre icons/colors
 * - Filter count display
 */

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Genre {
  id: string;
  name: string;
  color?: string;
  icon?: string;
}

interface GenreFilterProps {
  genres: Genre[];
  selectedGenres?: string[];
  onGenreChange?: (genres: string[]) => void;
  multiSelect?: boolean;
}

const DEFAULT_GENRES: Genre[] = [
  { id: 'pop', name: 'Pop', color: 'bg-pink-500/20 border-pink-500/40' },
  { id: 'rock', name: 'Rock', color: 'bg-red-500/20 border-red-500/40' },
  { id: 'hiphop', name: 'Hip-Hop', color: 'bg-purple-500/20 border-purple-500/40' },
  { id: 'edm', name: 'EDM', color: 'bg-blue-500/20 border-blue-500/40' },
  { id: 'jazz', name: 'Jazz', color: 'bg-amber-500/20 border-amber-500/40' },
  { id: 'classical', name: 'Classical', color: 'bg-indigo-500/20 border-indigo-500/40' },
  { id: 'rnb', name: 'R&B', color: 'bg-orange-500/20 border-orange-500/40' },
  { id: 'indie', name: 'Indie', color: 'bg-green-500/20 border-green-500/40' },
  { id: 'country', name: 'Country', color: 'bg-yellow-500/20 border-yellow-500/40' },
  { id: 'metal', name: 'Metal', color: 'bg-gray-500/20 border-gray-500/40' },
];

export default function GenreFilter({
  genres = DEFAULT_GENRES,
  selectedGenres = [],
  onGenreChange,
  multiSelect = true,
}: GenreFilterProps) {
  const [selected, setSelected] = useState<string[]>(selectedGenres);

  const handleGenreClick = (genreId: string) => {
    let newSelected: string[];

    if (multiSelect) {
      newSelected = selected.includes(genreId)
        ? selected.filter((g) => g !== genreId)
        : [...selected, genreId];
    } else {
      newSelected = selected.includes(genreId) ? [] : [genreId];
    }

    setSelected(newSelected);
    onGenreChange?.(newSelected);
  };

  const clearAll = () => {
    setSelected([]);
    onGenreChange?.([]);
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Genres</h3>
        {selected.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="text-yellow-400/60 hover:text-yellow-400 text-xs"
          >
            <X className="w-3 h-3 mr-1" />
            Clear ({selected.length})
          </Button>
        )}
      </div>

      {/* Genre Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {genres.map((genre) => (
          <button
            key={genre.id}
            onClick={() => handleGenreClick(genre.id)}
            className={`p-3 rounded-lg border-2 transition-all text-center font-medium text-sm ${
              selected.includes(genre.id)
                ? `${genre.color} border-yellow-400/60 text-yellow-400 shadow-lg shadow-yellow-500/20`
                : `${genre.color || 'bg-black/40 border-yellow-500/20'} text-yellow-400/70 hover:text-yellow-400 hover:border-yellow-500/40`
            }`}
          >
            {genre.name}
          </button>
        ))}
      </div>

      {/* Selected Genres Display */}
      {selected.length > 0 && (
        <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
          <p className="text-sm text-yellow-400/70 mb-2">
            Filtering by {selected.length} genre{selected.length !== 1 ? 's' : ''}:
          </p>
          <div className="flex flex-wrap gap-2">
            {selected.map((genreId) => {
              const genre = genres.find((g) => g.id === genreId);
              return (
                <div
                  key={genreId}
                  className="flex items-center gap-2 px-3 py-1 bg-yellow-500/20 border border-yellow-500/40 rounded-full text-sm text-yellow-400"
                >
                  {genre?.name}
                  <button
                    onClick={() => handleGenreClick(genreId)}
                    className="hover:text-yellow-300"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
