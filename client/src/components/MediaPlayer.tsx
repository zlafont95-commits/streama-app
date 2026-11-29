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
 * Enhanced Media Player Component
 * 
 * A fully-featured audio/video player with:
 * - Play/Pause controls
 * - Skip forward/backward buttons
 * - Progress bar with seek functionality
 * - Time display (current/total)
 * - Volume control
 * - Shuffle and repeat modes
 * - Responsive design
 * 
 * @author Streama Team (Zachary Lafontaine)
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Repeat1,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

interface MediaPlayerProps {
  title?: string;
  artist?: string;
  image?: string;
  duration?: number;
  onPlay?: () => void;
  onPause?: () => void;
  onSkipNext?: () => void;
  onSkipPrev?: () => void;
}

type RepeatMode = 'off' | 'all' | 'one';

export default function MediaPlayer({
  title = 'Nothing playing',
  artist = 'Select published media to begin playback',
  image = '',
  duration = 0,
  onPlay,
  onPause,
  onSkipNext,
  onSkipPrev,
}: MediaPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(100);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const audioRef = useRef<HTMLAudioElement>(null);

  // Format time in mm:ss format
  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      onPlay?.();
    } else {
      onPause?.();
    }
  };

  const handleSkipNext = () => {
    setCurrentTime(0);
    onSkipNext?.();
  };

  const handleSkipPrev = () => {
    if (currentTime > 3) {
      setCurrentTime(0);
    } else {
      onSkipPrev?.();
    }
  };

  const handleProgressChange = (value: number[]) => {
    setCurrentTime(value[0]);
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (newVolume === 0) {
      setIsMuted(true);
    } else if (isMuted) {
      setIsMuted(false);
    }
  };

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
  };

  const toggleShuffle = () => {
    setShuffle(!shuffle);
  };

  const toggleRepeat = () => {
    const modes: RepeatMode[] = ['off', 'all', 'one'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setRepeatMode(modes[nextIndex]);
  };

  return (
    <div className="w-full bg-gradient-to-b from-black/80 to-black/60 backdrop-blur-xl rounded-2xl border border-yellow-500/20 p-6 shadow-2xl">
      {/* Album Art */}
      <div className="flex justify-center mb-6">
        <div className="relative">
          <div className="absolute inset-0 bg-yellow-500/30 blur-2xl rounded-xl"></div>
          {image ? <img src={image} alt={title} className="relative h-40 w-40 rounded-xl border-2 border-yellow-500/30 object-cover" /> : <div className="relative flex h-40 w-40 items-center justify-center rounded-xl border-2 border-yellow-500/30 bg-slate-950 px-4 text-center text-sm font-medium text-yellow-100/70">Artwork unavailable</div>}
        </div>
      </div>

      {/* Track Info */}
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-white mb-1">{title}</h3>
        <p className="text-yellow-400/70 text-sm">{artist}</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <Slider
          value={[currentTime]}
          onValueChange={handleProgressChange}
          max={duration}
          step={1}
          className="w-full"
        />
        <div className="flex justify-between mt-2 text-xs text-yellow-400/60">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Main Controls */}
      <div className="flex items-center justify-center gap-4 mb-6">
        {/* Skip Previous */}
        <Button
          variant="ghost"
          size="icon"
          onClick={handleSkipPrev}
          className="text-yellow-400 hover:bg-yellow-500/20 hover:text-yellow-300 transition-all"
          title="Previous track"
        >
          <SkipBack className="w-5 h-5" />
        </Button>

        {/* Play/Pause */}
        <Button
          onClick={handlePlayPause}
          className="relative group bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-300 hover:to-yellow-500 text-black rounded-full p-4 transition-all hover:scale-110"
          title={isPlaying ? 'Pause' : 'Play'}
        >
          <div className="absolute inset-0 bg-yellow-500/40 blur-lg rounded-full group-hover:blur-xl transition-all"></div>
          <div className="relative">
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-0.5" />
            )}
          </div>
        </Button>

        {/* Skip Next */}
        <Button
          variant="ghost"
          size="icon"
          onClick={handleSkipNext}
          className="text-yellow-400 hover:bg-yellow-500/20 hover:text-yellow-300 transition-all"
          title="Next track"
        >
          <SkipForward className="w-5 h-5" />
        </Button>
      </div>

      {/* Secondary Controls */}
      <div className="flex items-center justify-between">
        {/* Left Controls */}
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleShuffle}
            className={`transition-all ${
              shuffle
                ? 'text-yellow-400 bg-yellow-500/20'
                : 'text-yellow-400/50 hover:text-yellow-400 hover:bg-yellow-500/10'
            }`}
            title="Toggle shuffle"
          >
            <Shuffle className="w-4 h-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleRepeat}
            className={`transition-all ${
              repeatMode !== 'off'
                ? 'text-yellow-400 bg-yellow-500/20'
                : 'text-yellow-400/50 hover:text-yellow-400 hover:bg-yellow-500/10'
            }`}
            title="Toggle repeat"
          >
            {repeatMode === 'one' ? (
              <Repeat1 className="w-4 h-4" />
            ) : (
              <Repeat className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleMuteToggle}
            className="text-yellow-400 hover:bg-yellow-500/20 transition-all"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </Button>

          <div className="w-24">
            <Slider
              value={[isMuted ? 0 : volume]}
              onValueChange={handleVolumeChange}
              max={100}
              step={1}
              className="w-full"
            />
          </div>

          <span className="text-xs text-yellow-400/60 w-8 text-right">
            {isMuted ? '0' : volume}%
          </span>
        </div>
      </div>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src=""
        crossOrigin="anonymous"
        onTimeUpdate={(e) => {
          if (isPlaying) {
            setCurrentTime(e.currentTarget.currentTime);
          }
        }}
        onEnded={() => {
          if (repeatMode === 'one') {
            setCurrentTime(0);
          } else {
            handleSkipNext();
          }
        }}
      />
    </div>
  );
}
