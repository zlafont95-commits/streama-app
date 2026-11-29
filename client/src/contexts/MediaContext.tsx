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

import { createContext, useContext, useState, useRef, ReactNode, useEffect } from "react";

interface MediaItem {
  id: string;
  type: "audio" | "video";
  title: string;
  artist: string;
  url: string;
  thumbnail?: string;
  duration?: number;
}

interface MediaContextType {
  currentMedia: MediaItem | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playMedia: (media: MediaItem) => void;
  togglePlay: () => void;
  seekTo: (time: number) => void;
  setVolume: (volume: number) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

const MediaContext = createContext<MediaContextType | undefined>(undefined);

export function MediaProvider({ children }: { children: ReactNode }) {
  const [currentMedia, setCurrentMedia] = useState<MediaItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);

  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const playMedia = (media: MediaItem) => {
    setCurrentMedia(media);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (!currentMedia) return;

    const mediaElement = currentMedia.type === "audio" ? audioRef.current : videoRef.current;
    
    if (isPlaying) {
      mediaElement?.pause();
    } else {
      mediaElement?.play();
    }
    
    setIsPlaying(!isPlaying);
  };

  const seekTo = (time: number) => {
    const mediaElement = currentMedia?.type === "audio" ? audioRef.current : videoRef.current;
    if (mediaElement) {
      mediaElement.currentTime = time;
      setCurrentTime(time);
    }
  };

  const setVolume = (vol: number) => {
    setVolumeState(vol);
    if (audioRef.current) audioRef.current.volume = vol;
    if (videoRef.current) videoRef.current.volume = vol;
  };

  // Update current time
  useEffect(() => {
    const mediaElement = currentMedia?.type === "audio" ? audioRef.current : videoRef.current;
    
    const updateTime = () => {
      if (mediaElement) {
        setCurrentTime(mediaElement.currentTime);
        setDuration(mediaElement.duration || 0);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    if (mediaElement) {
      mediaElement.addEventListener("timeupdate", updateTime);
      mediaElement.addEventListener("ended", handleEnded);
      mediaElement.addEventListener("loadedmetadata", updateTime);

      return () => {
        mediaElement.removeEventListener("timeupdate", updateTime);
        mediaElement.removeEventListener("ended", handleEnded);
        mediaElement.removeEventListener("loadedmetadata", updateTime);
      };
    }
  }, [currentMedia]);

  // Auto-play when media changes
  useEffect(() => {
    if (currentMedia && isPlaying) {
      const mediaElement = currentMedia.type === "audio" ? audioRef.current : videoRef.current;
      mediaElement?.play().catch(console.error);
    }
  }, [currentMedia, isPlaying]);

  return (
    <MediaContext.Provider
      value={{
        currentMedia,
        isPlaying,
        currentTime,
        duration,
        volume,
        playMedia,
        togglePlay,
        seekTo,
        setVolume,
        audioRef,
        videoRef,
      }}
    >
      {children}
      {/* Hidden audio element */}
      <audio ref={audioRef} src={currentMedia?.type === "audio" ? currentMedia.url : ""} />
      {/* Hidden video element for audio-only playback */}
      {currentMedia?.type === "video" && (
        <video
          ref={videoRef}
          src={currentMedia.url}
          style={{ display: "none" }}
        />
      )}
    </MediaContext.Provider>
  );
}

export function useMedia() {
  const context = useContext(MediaContext);
  if (!context) {
    throw new Error("useMedia must be used within MediaProvider");
  }
  return context;
}
