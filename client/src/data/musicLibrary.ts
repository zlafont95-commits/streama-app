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

// Curated music library with free-to-use audio samples
// Using royalty-free music from various sources

export interface Song {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number;
  url: string;
  thumbnail: string;
  genre: string;
}

export interface VideoItem {
  id: string;
  title: string;
  artist: string;
  duration: number;
  url: string;
  thumbnail: string;
  views: number;
}

// Free music samples from various sources
export const musicLibrary: Song[] = [
  {
    id: "1",
    title: "Summer Breeze",
    artist: "Chill Beats",
    album: "Relaxation",
    duration: 180,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    thumbnail: "🌅",
    genre: "Chill"
  },
  {
    id: "2",
    title: "Electronic Dreams",
    artist: "Synth Wave",
    album: "Future Sounds",
    duration: 210,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    thumbnail: "🎹",
    genre: "Electronic"
  },
  {
    id: "3",
    title: "Jazz Nights",
    artist: "The Blue Notes",
    album: "Midnight Sessions",
    duration: 240,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    thumbnail: "🎷",
    genre: "Jazz"
  },
  {
    id: "4",
    title: "Rock Anthem",
    artist: "Thunder Road",
    album: "Live & Loud",
    duration: 195,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    thumbnail: "🎸",
    genre: "Rock"
  },
  {
    id: "5",
    title: "Acoustic Sunrise",
    artist: "Folk Harmony",
    album: "Morning Light",
    duration: 165,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    thumbnail: "🌄",
    genre: "Acoustic"
  },
  {
    id: "6",
    title: "Hip Hop Vibes",
    artist: "MC Flow",
    album: "Street Poetry",
    duration: 200,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    thumbnail: "🎤",
    genre: "Hip Hop"
  },
  {
    id: "7",
    title: "Classical Symphony",
    artist: "Orchestra Ensemble",
    album: "Timeless Classics",
    duration: 300,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    thumbnail: "🎻",
    genre: "Classical"
  },
  {
    id: "8",
    title: "Tropical House",
    artist: "Island Beats",
    album: "Paradise",
    duration: 220,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    thumbnail: "🏝️",
    genre: "House"
  },
  {
    id: "9",
    title: "Ambient Space",
    artist: "Cosmic Sounds",
    album: "Interstellar",
    duration: 270,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    thumbnail: "🌌",
    genre: "Ambient"
  },
  {
    id: "10",
    title: "Pop Energy",
    artist: "Bright Stars",
    album: "Chart Toppers",
    duration: 185,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
    thumbnail: "⭐",
    genre: "Pop"
  }
];

// Sample video content (using Big Buck Bunny and other open-source videos)
export const videoLibrary: VideoItem[] = [
  {
    id: "v1",
    title: "Big Buck Bunny",
    artist: "Blender Foundation",
    duration: 596,
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    thumbnail: "🐰",
    views: 1500000
  },
  {
    id: "v2",
    title: "Elephant's Dream",
    artist: "Orange Open Movie Project",
    duration: 654,
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    thumbnail: "🐘",
    views: 980000
  },
  {
    id: "v3",
    title: "For Bigger Blazes",
    artist: "Google",
    duration: 15,
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    thumbnail: "🔥",
    views: 750000
  },
  {
    id: "v4",
    title: "For Bigger Escape",
    artist: "Google",
    duration: 15,
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    thumbnail: "🚗",
    views: 820000
  },
  {
    id: "v5",
    title: "For Bigger Fun",
    artist: "Google",
    duration: 60,
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    thumbnail: "🎉",
    views: 1200000
  },
  {
    id: "v6",
    title: "Sintel",
    artist: "Blender Foundation",
    duration: 888,
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    thumbnail: "🐉",
    views: 2100000
  },
  {
    id: "v7",
    title: "Tears of Steel",
    artist: "Blender Foundation",
    duration: 734,
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    thumbnail: "🤖",
    views: 1800000
  },
  {
    id: "v8",
    title: "We Are Going On Bullrun",
    artist: "Volkswagen",
    duration: 60,
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    thumbnail: "🏁",
    views: 650000
  }
];

export const genres = [
  "All",
  "Chill",
  "Electronic",
  "Jazz",
  "Rock",
  "Acoustic",
  "Hip Hop",
  "Classical",
  "House",
  "Ambient",
  "Pop"
];

export function searchSongs(query: string, genre?: string): Song[] {
  let results = musicLibrary;
  
  if (genre && genre !== "All") {
    results = results.filter(song => song.genre === genre);
  }
  
  if (query) {
    const lowerQuery = query.toLowerCase();
    results = results.filter(
      song =>
        song.title.toLowerCase().includes(lowerQuery) ||
        song.artist.toLowerCase().includes(lowerQuery) ||
        song.album?.toLowerCase().includes(lowerQuery)
    );
  }
  
  return results;
}

export function searchVideos(query: string): VideoItem[] {
  if (!query) return videoLibrary;
  
  const lowerQuery = query.toLowerCase();
  return videoLibrary.filter(
    video =>
      video.title.toLowerCase().includes(lowerQuery) ||
      video.artist.toLowerCase().includes(lowerQuery)
  );
}

export function getSongById(id: string): Song | undefined {
  return musicLibrary.find(song => song.id === id);
}

export function getVideoById(id: string): VideoItem | undefined {
  return videoLibrary.find(video => video.id === id);
}

