/*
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
 * Last Updated: May 6, 2026
 */

import { trpc } from '@/lib/trpc';
import { Lock, Star, Zap } from 'lucide-react';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { useMemo, useState } from 'react';

type AchievementRecord = {
  id: number | string;
  name: string;
  description: string;
  points: number;
  unlocked: boolean;
  icon?: string | null;
  category: string;
};

export default function Achievements() {
  const { data, isLoading, error } = trpc.achievements.getAll.useQuery({});
  const [selectedCategory, setSelectedCategory] = useState('all');

  const achievements: AchievementRecord[] = (data?.achievements ?? []).map(achievement => ({
    id: achievement.id,
    name: achievement.name,
    description: achievement.description ?? "No description is available.",
    points: achievement.rewardPoints,
    unlocked: achievement.isUnlocked,
    icon: achievement.icon,
    category: achievement.category,
  }));
  const categories = useMemo(() => Array.from(new Set(achievements.map(achievement => achievement.category))).sort(), [achievements]);
  const visibleAchievements = selectedCategory === 'all'
    ? achievements
    : achievements.filter(achievement => achievement.category === selectedCategory);
  const unlockedCount = achievements.filter(achievement => achievement.unlocked).length;
  const completionPercentage = achievements.length > 0 ? Math.round((unlockedCount / achievements.length) * 100) : 0;
  const totalPoints = achievements.filter(achievement => achievement.unlocked).reduce((sum, achievement) => sum + achievement.points, 0);

  if (error) {
    return (
      <div className="w-full">
        <h1 className="text-4xl font-bold text-white mb-2">🏆 Achievements</h1>
        <p className="text-red-400">Error loading achievements: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">🏆 Achievements</h1>
        <p className="text-white/60">
          {isLoading ? 'Loading achievements...' : `${unlockedCount} of ${achievements.length} unlocked`}
        </p>
      </div>

      {/* Achievement Stats */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg p-6 border border-purple-500/30">
            <p className="text-white/60 text-sm mb-2">Achievements Unlocked</p>
            <p className="text-3xl font-bold text-purple-400">{unlockedCount}</p>
            <p className="text-white/60 text-xs mt-2">of {achievements.length} total</p>
          </div>
          <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-lg p-6 border border-yellow-500/30">
            <p className="text-white/60 text-sm mb-2">Completion Rate</p>
            <p className="text-3xl font-bold text-yellow-400">
              {completionPercentage}%
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/30" role="progressbar" aria-label="Achievement completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completionPercentage}>
              <div className="h-full rounded-full bg-yellow-400" style={{ width: `${completionPercentage}%` }} />
            </div>
          </div>
          <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 rounded-lg p-6 border border-cyan-500/30">
            <p className="text-white/60 text-sm mb-2">Total Points Earned</p>
            <p className="text-3xl font-bold text-cyan-400">{totalPoints}</p>
          </div>
        </div>
      )}

      {!isLoading && categories.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2" aria-label="Achievement categories">
          <button type="button" onClick={() => setSelectedCategory('all')} className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${selectedCategory === 'all' ? 'bg-violet-300 text-slate-950' : 'bg-white/5 text-white/70 hover:bg-white/10'}`}>
            All ({achievements.length})
          </button>
          {categories.map(category => (
            <button key={category} type="button" onClick={() => setSelectedCategory(category)} className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize transition-colors ${selectedCategory === category ? 'bg-violet-300 text-slate-950' : 'bg-white/5 text-white/70 hover:bg-white/10'}`}>
              {category} ({achievements.filter(achievement => achievement.category === category).length})
            </button>
          ))}
        </div>
      )}

      {/* Achievements Grid */}
      {isLoading ? (
        <LoadingSkeleton count={12} type="grid" height="200px" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleAchievements.map(achievement => (
            <div
              key={achievement.id}
              className={`rounded-lg p-6 border transition-all ${
                achievement.unlocked
                  ? 'bg-white/5 border-white/20 hover:border-white/40'
                  : 'bg-black/30 border-white/5 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl">{achievement.icon || '🎯'}</div>
                {achievement.unlocked ? (
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                ) : (
                  <Lock className="w-5 h-5 text-white/40" />
                )}
              </div>

              <h3 className="text-white font-bold mb-2">{achievement.name}</h3>
              <p className="text-white/60 text-sm mb-4">{achievement.description}</p>

              <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-violet-200/80">{achievement.category}</p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <span className="text-yellow-400 font-semibold">{achievement.points} pts</span>
                </div>
                {achievement.unlocked && (
                  <span className="text-xs px-2 py-1 rounded-full bg-green-500/30 text-green-200">
                    Unlocked
                  </span>
                )}
              </div>

            </div>
          ))}
          {visibleAchievements.length === 0 && <p className="col-span-full rounded-lg border border-white/10 bg-white/[0.02] p-6 text-sm text-white/60">No persisted achievements are available in this category.</p>}
        </div>
      )}
    </div>
  );
}
