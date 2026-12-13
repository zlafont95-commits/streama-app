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

import { trpc } from '@/lib/trpc';
import ContentGrid from '@/components/ContentGrid';
import type { GridItem } from '@/types/grid';
import { Loader2 } from 'lucide-react';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import Pagination from '@/components/Pagination';
import { useCallback, useMemo, useState } from 'react';
import { useContentUpdates } from '@/hooks/useRealtimeSubscription';
import { useMedia } from '@/contexts/MediaContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type LiveVideo = {
  id: number | string;
  title: string;
  channel?: string | null;
  thumbnail?: string | null;
  views?: number | null;
  duration?: number | null;
};

export default function Videos() {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  // Fetch real-time live video data from tRPC
  const { data, isLoading, error } = trpc.realtimeContent.getVideos.useQuery(undefined, { staleTime: 30_000 });
  const playlistsQuery = trpc.playlist.getAll.useQuery(undefined, { staleTime: 30_000 });
  const playlists = playlistsQuery.data ?? [];
  const utils = trpc.useUtils();
  const { playMedia } = useMedia();
  const [lastLiveUpdate, setLastLiveUpdate] = useState<Date | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [playlistMessage, setPlaylistMessage] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<GridItem | null>(null);
  const [libraryQuery, setLibraryQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'recent' | 'title' | 'views'>('recent');
  const updatePlaylist = trpc.playlist.update.useMutation({
    onSuccess: () => void utils.playlist.getAll.invalidate(),
  });
  const refreshVideos = useCallback(() => {
    setLastLiveUpdate(new Date());
    void utils.realtimeContent.getVideos.invalidate();
  }, [utils]);
  const liveUpdates = useContentUpdates('video', refreshVideos);
  const playApprovedVideo = useCallback(async (item: GridItem) => {
    const id = Number(item.id);
    if (!Number.isInteger(id) || id <= 0) return;
    setPlaybackError(null);
    try {
      const playback = await utils.creatorCatalog.getPlaybackUrl.fetch({ id });
      if (playback.mediaType !== 'video') throw new Error('This item is not a video.');
      playMedia({ id: item.id, type: 'video', title: item.title, artist: item.subtitle ?? 'Channel unavailable', url: playback.url, thumbnail: item.image });
    } catch (playbackFailure) {
      setPlaybackError(playbackFailure instanceof Error ? playbackFailure.message : 'Playback is unavailable.');
    }
  }, [playMedia, utils.creatorCatalog.getPlaybackUrl]);
  const addVideoToPlaylist = useCallback(async (playlist: typeof playlists[number]) => {
    if (!selectedVideo) return;
    const songs = Array.isArray(playlist.songs) ? playlist.songs : [];
    if (songs.some((entry: { id?: string }) => String(entry.id) === selectedVideo.id)) {
      setPlaylistMessage("This video is already in that playlist.");
      return;
    }
    await updatePlaylist.mutateAsync({
      id: playlist.id,
      songs: [...songs, { id: selectedVideo.id, type: "video", title: selectedVideo.title, channel: selectedVideo.subtitle, thumbnail: selectedVideo.image }],
    });
    setPlaylistMessage(`Added “${selectedVideo.title}” to ${playlist.name}.`);
    setSelectedVideo(null);
  }, [selectedVideo, updatePlaylist]);

  // Convert data to grid items
  const gridItems: GridItem[] = ((data?.data ?? []) as LiveVideo[]).map(item => ({
    id: String(item.id),
    title: item.title,
    subtitle: item.channel ?? 'Channel unavailable',
    image: item.thumbnail ?? undefined,
    type: 'video' as const,
    views: item.views ?? 0,
    duration: item.duration ?? 0,
    accentColor: 'purple',
  }));
  const visibleGridItems = useMemo(() => {
    const normalizedQuery = libraryQuery.trim().toLocaleLowerCase();
    const filtered = normalizedQuery
      ? gridItems.filter(item => `${item.title} ${item.subtitle ?? ''}`.toLocaleLowerCase().includes(normalizedQuery))
      : gridItems;
    return [...filtered].sort((first, second) => {
      if (sortOrder === 'title') return first.title.localeCompare(second.title);
      if (sortOrder === 'views') return (second.views ?? 0) - (first.views ?? 0);
      return 0;
    });
  }, [gridItems, libraryQuery, sortOrder]);

  if (error) {
    return (
      <div className="w-full">
        <h1 className="text-4xl font-bold text-white mb-2">Videos</h1>
        <p className="text-red-400">Error loading videos: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="streama-page-shell w-full px-4 pb-12 pt-5 sm:px-6 lg:px-8">
      <section className="glass-hero-panel relative mb-7 overflow-hidden rounded-3xl border border-violet-300/15 px-5 py-6 sm:px-7 sm:py-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-violet-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-[11px] font-black uppercase tracking-[0.22em] text-violet-200/85">Published video</p>
            <h1 className="mb-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Video Library</h1>
            <p className="max-w-xl text-sm leading-6 text-white/65 sm:text-base">
              {isLoading ? 'Loading published videos...' : gridItems.length ? `Browse ${visibleGridItems.length} of ${gridItems.length} published videos` : 'No published videos are available yet.'}
            </p>
          </div>
          <p className="glass-status-chip shrink-0 rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-emerald-200 shadow-[0_12px_32px_rgba(0,0,0,0.2)]" aria-live="polite">
            {liveUpdates.isConnected ? `Live updates on${lastLiveUpdate ? ' · just refreshed' : ''}` : 'Live updates reconnecting…'}
          </p>
        </div>
      </section>
      {playbackError && <p className="mb-4 rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{playbackError}</p>}
      {playlistMessage && <p className="mb-4 rounded-2xl border border-emerald-300/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">{playlistMessage}</p>}
      {!isLoading && gridItems.length > 0 && (
        <div className="glass-control-panel mb-6 grid gap-3 rounded-2xl border border-white/10 p-3 sm:grid-cols-[1fr_12rem]" aria-label="Video library controls">
          <Input value={libraryQuery} onChange={event => setLibraryQuery(event.target.value)} placeholder="Filter published videos by title or channel" className="rounded-xl border-white/15 bg-white/[0.06] text-white placeholder:text-white/40" />
          <select value={sortOrder} onChange={event => setSortOrder(event.target.value as typeof sortOrder)} className="rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none ring-violet-300 focus:ring-2">
            <option value="recent">Returned order</option>
            <option value="title">Title A–Z</option>
            <option value="views">Most views</option>
          </select>
        </div>
      )}

      {isLoading ? (
        <LoadingSkeleton count={12} type="grid" height="200px" />
      ) : (
        <ContentGrid
          items={visibleGridItems}
          columns={4}
          onCardPlay={playApprovedVideo}
          onCardMore={setSelectedVideo}
        />
      )}
      {!isLoading && gridItems.length > 0 && visibleGridItems.length === 0 && <p className="mt-6 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-sm text-white/60">No published videos match this filter.</p>}
      {selectedVideo && (
        <section className="glass-control-panel mt-8 rounded-3xl border border-white/10 p-5 sm:p-6" aria-label="Save video to playlist">
          <p className="mb-2 text-[11px] font-black uppercase tracking-[0.2em] text-violet-200/80">Your collection</p>
          <h2 className="text-lg font-bold text-white">Save “{selectedVideo.title}” to a playlist</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {playlistsQuery.isLoading ? <p className="text-sm text-white/60" role="status">Loading playlists…</p> : playlistsQuery.isError && !playlists.length ? <p className="text-sm text-rose-200" role="alert">Playlists are unavailable right now.</p> : playlists.length ? <>
              {playlistsQuery.isError ? <p className="w-full text-sm text-rose-200" role="alert">Could not refresh playlists. Showing the available playlists already loaded.</p> : null}
              {playlists.map(playlist => (
              <Button key={playlist.id} type="button" variant="secondary" disabled={updatePlaylist.isPending} onClick={() => void addVideoToPlaylist(playlist)}>
                {playlist.name}
              </Button>
              ))}
            </> : <p className="text-sm text-white/60">Create a playlist first, then return to save this approved video.</p>}
            <Button type="button" variant="ghost" onClick={() => setSelectedVideo(null)}>Cancel</Button>
          </div>
        </section>
      )}
    </div>
  );
}
