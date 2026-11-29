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

import React, { useState, useEffect } from 'react';
import { 
  Trophy, Zap, TrendingUp, Clock, Star, Award, 
  ChevronRight, Sparkles, Target, Gift
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';

// Tier definitions with colors and requirements
export interface TierInfo {
  id: string;
  name: string;
  minPoints: number;
  maxPoints: number;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
  benefits: string[];
  multiplier: number;
}

export const TIERS: TierInfo[] = [
  {
    id: 'bronze',
    name: 'Bronze',
    minPoints: 0,
    maxPoints: 499,
    color: '#CD7F32',
    bgColor: 'bg-amber-900/30',
    borderColor: 'border-amber-700',
    icon: '🥉',
    benefits: ['Basic rewards', '1x point multiplier'],
    multiplier: 1.0,
  },
  {
    id: 'silver',
    name: 'Silver',
    minPoints: 500,
    maxPoints: 1999,
    color: '#C0C0C0',
    bgColor: 'bg-gray-500/30',
    borderColor: 'border-gray-400',
    icon: '🥈',
    benefits: ['5% bonus points', 'Early access to features', '1.05x multiplier'],
    multiplier: 1.05,
  },
  {
    id: 'gold',
    name: 'Gold',
    minPoints: 2000,
    maxPoints: 4999,
    color: '#FFD700',
    bgColor: 'bg-yellow-500/30',
    borderColor: 'border-yellow-500',
    icon: '🥇',
    benefits: ['10% bonus points', 'Exclusive playlists', 'Priority support', '1.1x multiplier'],
    multiplier: 1.1,
  },
  {
    id: 'platinum',
    name: 'Platinum',
    minPoints: 5000,
    maxPoints: 9999,
    color: '#E5E4E2',
    bgColor: 'bg-slate-300/30',
    borderColor: 'border-slate-300',
    icon: '💎',
    benefits: ['15% bonus points', 'VIP events', 'Custom badges', 'Ad-free experience', '1.15x multiplier'],
    multiplier: 1.15,
  },
  {
    id: 'diamond',
    name: 'Diamond',
    minPoints: 10000,
    maxPoints: Infinity,
    color: '#B9F2FF',
    bgColor: 'bg-cyan-400/30',
    borderColor: 'border-cyan-400',
    icon: '👑',
    benefits: ['20% bonus points', 'All premium features', 'Exclusive merch', 'Direct artist access', '1.2x multiplier'],
    multiplier: 1.2,
  },
];

export interface TierProgressData {
  currentPoints: number;
  currentTier: TierInfo;
  nextTier: TierInfo | null;
  pointsToNextTier: number;
  progressPercent: number;
  estimatedDaysToNextTier: number;
  dailyPointsAverage: number;
  weeklyPointsEarned: number;
  monthlyPointsEarned: number;
  streakDays: number;
  streakMultiplier: number;
}

interface TierProgressWidgetProps {
  variant?: 'compact' | 'full' | 'mini';
  showEstimate?: boolean;
  showBenefits?: boolean;
  onViewDetails?: () => void;
}

// Calculate tier from points
const getTierFromPoints = (points: number): TierInfo => {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (points >= TIERS[i].minPoints) {
      return TIERS[i];
    }
  }
  return TIERS[0];
};

// Get next tier
const getNextTier = (currentTier: TierInfo): TierInfo | null => {
  const currentIndex = TIERS.findIndex(t => t.id === currentTier.id);
  if (currentIndex < TIERS.length - 1) {
    return TIERS[currentIndex + 1];
  }
  return null;
};

// Calculate progress data
const calculateProgressData = (points: number, dailyAvg: number = 15): TierProgressData => {
  const currentTier = getTierFromPoints(points);
  const nextTier = getNextTier(currentTier);
  
  let pointsToNextTier = 0;
  let progressPercent = 100;
  let estimatedDays = 0;

  if (nextTier) {
    pointsToNextTier = nextTier.minPoints - points;
    const tierRange = nextTier.minPoints - currentTier.minPoints;
    const pointsInTier = points - currentTier.minPoints;
    progressPercent = Math.min(100, Math.round((pointsInTier / tierRange) * 100));
    estimatedDays = dailyAvg > 0 ? Math.ceil(pointsToNextTier / dailyAvg) : 999;
  }

  return {
    currentPoints: points,
    currentTier,
    nextTier,
    pointsToNextTier,
    progressPercent,
    estimatedDaysToNextTier: estimatedDays,
    dailyPointsAverage: dailyAvg,
    weeklyPointsEarned: dailyAvg * 7,
    monthlyPointsEarned: dailyAvg * 30,
    streakDays: 7,
    streakMultiplier: 1.25,
  };
};

// Glass card component
const GlassCard = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`relative ${className}`}>
    <div className="absolute inset-0 bg-app-yellow/10 rounded-2xl blur-lg"></div>
    <div className="relative bg-black/40 backdrop-blur-xl rounded-2xl border border-app-yellow/30 shadow-xl overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-app-yellow/5 via-transparent to-transparent"></div>
      <div className="relative z-10">{children}</div>
    </div>
  </div>
);

export default function TierProgressWidget({ 
  variant = 'full',
  showEstimate = true,
  showBenefits = true,
  onViewDetails
}: TierProgressWidgetProps) {
  const [data, setData] = useState<TierProgressData | null>(null);
  const [animatedProgress, setAnimatedProgress] = useState(0);

  // Load progress data
  useEffect(() => {
    // Demo data - in production this would come from the API
    const points = 450; // Current user points
    const dailyAvg = 15; // Average daily points earned
    const progressData = calculateProgressData(points, dailyAvg);
    setData(progressData);

    // Animate progress bar
    setTimeout(() => {
      setAnimatedProgress(progressData.progressPercent);
    }, 100);
  }, []);

  if (!data) {
    return (
      <GlassCard className="animate-pulse">
        <div className="p-6 h-40"></div>
      </GlassCard>
    );
  }

  // Mini variant - just shows tier badge and points
  if (variant === 'mini') {
    return (
      <div 
        className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${data.currentTier.bgColor} border ${data.currentTier.borderColor} cursor-pointer hover:opacity-80 transition-opacity`}
        onClick={onViewDetails}
      >
        <span className="text-lg">{data.currentTier.icon}</span>
        <span className="font-bold" style={{ color: data.currentTier.color }}>
          {data.currentPoints.toLocaleString()}
        </span>
        <Zap className="w-4 h-4" style={{ color: data.currentTier.color }} />
      </div>
    );
  }

  // Compact variant - shows tier, progress bar, and points to next tier
  if (variant === 'compact') {
    return (
      <GlassCard>
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">{data.currentTier.icon}</span>
              <div>
                <p className="font-bold" style={{ color: data.currentTier.color }}>
                  {data.currentTier.name}
                </p>
                <p className="text-app-yellow/60 text-xs">
                  {data.currentPoints.toLocaleString()} pts
                </p>
              </div>
            </div>
            {data.nextTier && (
              <div className="text-right">
                <p className="text-app-yellow/60 text-xs">Next: {data.nextTier.name}</p>
                <p className="text-app-yellow text-sm font-bold">
                  {data.pointsToNextTier.toLocaleString()} pts to go
                </p>
              </div>
            )}
          </div>
          
          <div className="relative">
            <Progress 
              value={animatedProgress} 
              className="h-2 bg-black/40"
            />
            <div 
              className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out"
              style={{ 
                width: `${animatedProgress}%`,
                background: `linear-gradient(90deg, ${data.currentTier.color}, ${data.nextTier?.color || data.currentTier.color})`
              }}
            />
          </div>

          {showEstimate && data.nextTier && (
            <div className="flex items-center justify-between mt-2 text-xs text-app-yellow/50">
              <span className="flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                ~{data.estimatedDaysToNextTier} days
              </span>
              <span className="flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                {data.dailyPointsAverage} pts/day avg
              </span>
            </div>
          )}
        </div>
      </GlassCard>
    );
  }

  // Full variant - complete tier progress display
  return (
    <GlassCard>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div 
              className={`w-14 h-14 rounded-xl ${data.currentTier.bgColor} border-2 ${data.currentTier.borderColor} flex items-center justify-center`}
            >
              <span className="text-3xl">{data.currentTier.icon}</span>
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: data.currentTier.color }}>
                {data.currentTier.name}
              </p>
              <p className="text-app-yellow/60 text-sm">
                {data.currentPoints.toLocaleString()} total points
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center space-x-1 text-app-yellow">
              <Sparkles className="w-4 h-4" />
              <span className="font-bold">{data.currentTier.multiplier}x</span>
            </div>
            <p className="text-app-yellow/50 text-xs">Point Multiplier</p>
          </div>
        </div>

        {/* Progress to Next Tier */}
        {data.nextTier ? (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-app-yellow/70 text-sm">Progress to {data.nextTier.name}</span>
              <span className="text-app-yellow font-bold">{data.progressPercent}%</span>
            </div>
            
            <div className="relative h-4 bg-black/40 rounded-full overflow-hidden border border-app-yellow/20">
              <div 
                className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out"
                style={{ 
                  width: `${animatedProgress}%`,
                  background: `linear-gradient(90deg, ${data.currentTier.color}, ${data.nextTier.color})`
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white drop-shadow-lg">
                  {data.pointsToNextTier.toLocaleString()} pts to go
                </span>
              </div>
            </div>

            {/* Tier markers */}
            <div className="flex justify-between mt-2">
              <div className="flex items-center space-x-1">
                <span className="text-lg">{data.currentTier.icon}</span>
                <span className="text-xs" style={{ color: data.currentTier.color }}>
                  {data.currentTier.minPoints.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-xs" style={{ color: data.nextTier.color }}>
                  {data.nextTier.minPoints.toLocaleString()}
                </span>
                <span className="text-lg">{data.nextTier.icon}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-6 p-4 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl border border-cyan-400/30">
            <div className="flex items-center space-x-3">
              <Trophy className="w-8 h-8 text-cyan-400" />
              <div>
                <p className="text-cyan-400 font-bold">Maximum Tier Reached!</p>
                <p className="text-cyan-400/70 text-sm">You've achieved Diamond status</p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        {showEstimate && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="p-3 bg-black/20 rounded-xl border border-app-yellow/20 text-center">
              <Clock className="w-5 h-5 text-app-yellow mx-auto mb-1" />
              <p className="text-app-yellow font-bold">
                {data.nextTier ? `~${data.estimatedDaysToNextTier}` : '∞'}
              </p>
              <p className="text-app-yellow/50 text-xs">Days to next</p>
            </div>
            <div className="p-3 bg-black/20 rounded-xl border border-app-yellow/20 text-center">
              <TrendingUp className="w-5 h-5 text-green-400 mx-auto mb-1" />
              <p className="text-app-yellow font-bold">{data.dailyPointsAverage}</p>
              <p className="text-app-yellow/50 text-xs">Daily avg</p>
            </div>
            <div className="p-3 bg-black/20 rounded-xl border border-app-yellow/20 text-center">
              <Zap className="w-5 h-5 text-orange-400 mx-auto mb-1" />
              <p className="text-app-yellow font-bold">{data.streakDays}</p>
              <p className="text-app-yellow/50 text-xs">Day streak</p>
            </div>
          </div>
        )}

        {/* Current Tier Benefits */}
        {showBenefits && (
          <div className="mb-4">
            <p className="text-app-yellow/70 text-sm mb-2 flex items-center">
              <Star className="w-4 h-4 mr-1" />
              Your {data.currentTier.name} Benefits
            </p>
            <div className="flex flex-wrap gap-2">
              {data.currentTier.benefits.map((benefit, idx) => (
                <span 
                  key={idx}
                  className={`px-3 py-1 rounded-full text-xs ${data.currentTier.bgColor} border ${data.currentTier.borderColor}`}
                  style={{ color: data.currentTier.color }}
                >
                  {benefit}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Next Tier Preview */}
        {data.nextTier && showBenefits && (
          <div className="p-4 bg-black/20 rounded-xl border border-app-yellow/20">
            <p className="text-app-yellow/70 text-sm mb-2 flex items-center">
              <Target className="w-4 h-4 mr-1" />
              Unlock at {data.nextTier.name}
            </p>
            <div className="flex flex-wrap gap-2">
              {data.nextTier.benefits
                .filter(b => !data.currentTier.benefits.includes(b))
                .map((benefit, idx) => (
                  <span 
                    key={idx}
                    className="px-3 py-1 rounded-full text-xs bg-black/40 border border-app-yellow/30 text-app-yellow/70"
                  >
                    🔒 {benefit}
                  </span>
                ))}
            </div>
          </div>
        )}

        {/* View Details Button */}
        {onViewDetails && (
          <button
            onClick={onViewDetails}
            className="w-full mt-4 flex items-center justify-center space-x-2 py-3 bg-app-yellow/10 hover:bg-app-yellow/20 rounded-xl border border-app-yellow/30 text-app-yellow transition-all"
          >
            <span>View Full Progress</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </GlassCard>
  );
}

// Export helper functions for use elsewhere
export { getTierFromPoints, getNextTier, calculateProgressData };
