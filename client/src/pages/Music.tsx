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
 * Last Updated: May 9, 2026
 */

import { useCallback, useMemo, useState } from 'react';
import { trpc } from '@/lib/trpc';
import ContentGrid from '@/components/ContentGrid';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import type { GridItem } from '@/types/grid';
import { Loader2, Wifi, WifiOff } from 'lucide-react';
import { useContentUpdates } from '@/hooks/useRealtimeSubscription';
import { useMedia } from '@/contexts/MediaContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type LiveTrack = {
  id: number | string;
  title: string;
  artist?: string | null;
  image?: string | null;
  plays?: number | null;
  duration?: number | null;
};

export default function Music() {
  // Fetch real-time live track data from tRPC
  const { data, isLoading, error } = trpc.realtimeContent.getTracks.useQuery(undefined, { staleTime: 30_000 });
  const playlistsQuery = trpc.playlist.getAll.useQuery(undefined, { staleTime: 30_000 });
  const playlists = playlistsQuery.data ?? [];
  const utils = trpc.useUtils();
  const { playMedia } = useMedia();
  const [lastLiveUpdate, setLastLiveUpdate] = useState<Date | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [playlistMessage, setPlaylistMessage] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<GridItem | null>(null);
  const [libraryQuery, setLibraryQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'recent' | 'title' | 'plays'>('recent');
  const updatePlaylist = trpc.playlist.update.useMutation({
    onSuccess: () => void utils.playlist.getAll.invalidate(),
  });
  const refreshMusic = useCallback(() => {
    setLastLiveUpdate(new Date());
    void utils.realtimeContent.getTracks.invalidate();
  }, [utils]);
  const liveUpdates = useContentUpdates('track', refreshMusic);
  const playApprovedTrack = useCallback(async (item: GridItem) => {
    const id = Number(item.id);
    if (!Number.isInteger(id) || id <= 0) return;
    setPlaybackError(null);
    try {
      const playback = await utils.creatorCatalog.getPlaybackUrl.fetch({ id });
      if (playback.mediaType !== 'track') throw new Error('This item is not an audio track.');
      playMedia({ id: item.id, type: 'audio', title: item.title, artist: item.subtitle ?? 'Artist unavailable', url: playback.url, thumbnail: item.image });
    } catch (playbackFailure) {
      setPlaybackError(playbackFailure instanceof Error ? playbackFailure.message : 'Playback is unavailable.');
    }
  }, [playMedia, utils.creatorCatalog.getPlaybackUrl]);
  const addTrackToPlaylist = useCallback(async (playlist: typeof playlists[number]) => {
    if (!selectedTrack) return;
    const songs = Array.isArray(playlist.songs) ? playlist.songs : [];
    if (songs.some((entry: { id?: string }) => String(entry.id) === selectedTrack.id)) {
      setPlaylistMessage("This track is already in that playlist.");
      return;
    }
    await updatePlaylist.mutateAsync({
      id: playlist.id,
      songs: [...songs, { id: selectedTrack.id, type: "track", title: selectedTrack.title, artist: selectedTrack.subtitle, artwork: selectedTrack.image }],
    });
    setPlaylistMessage(`Added “${selectedTrack.title}” to ${playlist.name}.`);
    setSelectedTrack(null);
  }, [selectedTrack, updatePlaylist]);

  // Convert data to grid items
  const gridItems: GridItem[] = ((data?.data ?? []) as LiveTrack[]).map(item => ({
    id: String(item.id),
    title: item.title,
    subtitle: item.artist ?? 'Artist unavailable',
    image: item.image ?? undefined,
    type: 'track' as const,
    views: item.plays ?? 0,
    duration: item.duration ?? 0,
    accentColor: 'cyan',
  }));
  const visibleGridItems = useMemo(() => {
    const normalizedQuery = libraryQuery.trim().toLocaleLowerCase();
    const filtered = normalizedQuery
      ? gridItems.filter(item => `${item.title} ${item.subtitle ?? ''}`.toLocaleLowerCase().includes(normalizedQuery))
      : gridItems;

    return [...filtered].sort((first, second) => {
      if (sortOrder === 'title') return first.title.localeCompare(second.title);
      if (sortOrder === 'plays') return (second.views ?? 0) - (first.views ?? 0);
      return 0;
    });
  }, [gridItems, libraryQuery, sortOrder]);

  if (error) {
    return (
      <div className="w-full">
        <h1 className="text-4xl font-bold text-white mb-2">Music</h1>
        <p className="text-red-400">Error loading music: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="streama-page-shell w-full px-4 pb-12 pt-5 sm:px-6 lg:px-8">
      <section className="glass-hero-panel relative mb-7 overflow-hidden rounded-3xl border border-cyan-300/15 px-5 py-6 sm:px-7 sm:py-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-[11px] font-black uppercase tracking-[0.22em] text-cyan-200/80">Published music</p>
            <h1 className="mb-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Music Library</h1>
            <p className="max-w-xl text-sm leading-6 text-white/65 sm:text-base">
            {isLoading ? 'Loading published music...' : gridItems.length ? `Browse ${visibleGridItems.length} of ${gridItems.length} published tracks` : 'No published tracks are available yet.'}
            </p>
          </div>
          <div className="glass-status-chip flex shrink-0 items-center gap-2 rounded-2xl border border-white/10 px-4 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.2)]">
          {liveUpdates.isConnected ? (
            <>
              <Wifi className="h-4 w-4 text-emerald-300" />
              <span className="text-sm font-semibold text-emerald-200">Live updates on</span>
            </>
          ) : (
            <>
              <WifiOff className="h-4 w-4 text-amber-300" />
              <span className="text-sm font-semibold text-amber-200">Live updates reconnecting…</span>
            </>
          )}
          </div>
        </div>
      </section>
      {playbackError && <p className="mb-4 rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{playbackError}</p>}
      {playlistMessage && <p className="mb-4 rounded-2xl border border-emerald-300/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">{playlistMessage}</p>}
      {!isLoading && gridItems.length > 0 && (
        <div className="glass-control-panel mb-6 grid gap-3 rounded-2xl border border-white/10 p-3 sm:grid-cols-[1fr_12rem]" aria-label="Music library controls">
          <Input value={libraryQuery} onChange={event => setLibraryQuery(event.target.value)} placeholder="Filter published tracks by title or artist" className="rounded-xl border-white/15 bg-white/[0.06] text-white placeholder:text-white/40" />
          <select value={sortOrder} onChange={event => setSortOrder(event.target.value as typeof sortOrder)} className="rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none ring-cyan-300 focus:ring-2">
            <option value="recent">Returned order</option>
            <option value="title">Title A–Z</option>
            <option value="plays">Most plays</option>
          </select>
        </div>
      )}

      {isLoading ? (
        <LoadingSkeleton count={10} type="grid" height="220px" />
      ) : (
        <ContentGrid
          items={visibleGridItems}
          columns={5}
          onCardPlay={playApprovedTrack}
          onCardMore={setSelectedTrack}
        />
      )}
      {!isLoading && gridItems.length > 0 && visibleGridItems.length === 0 && <p className="mt-6 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-sm text-white/60">No published tracks match this filter.</p>}
      {selectedTrack && (
        <section className="glass-control-panel mt-8 rounded-3xl border border-white/10 p-5 sm:p-6" aria-label="Save track to playlist">
          <p className="mb-2 text-[11px] font-black uppercase tracking-[0.2em] text-cyan-200/75">Your collection</p>
          <h2 className="text-lg font-bold text-white">Save “{selectedTrack.title}” to a playlist</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {playlistsQuery.isLoading ? <p className="text-sm text-white/60" role="status">Loading playlists…</p> : playlistsQuery.isError && !playlists.length ? <p className="text-sm text-rose-200" role="alert">Playlists are unavailable right now.</p> : playlists.length ? <>
              {playlistsQuery.isError ? <p className="w-full text-sm text-rose-200" role="alert">Could not refresh playlists. Showing the available playlists already loaded.</p> : null}
              {playlists.map(playlist => (
              <Button key={playlist.id} type="button" variant="secondary" disabled={updatePlaylist.isPending} onClick={() => void addTrackToPlaylist(playlist)}>{playlist.name}</Button>
              ))}
            </> : <p className="text-sm text-white/60">Create a playlist first, then return to save this approved track.</p>}
            <Button type="button" variant="ghost" onClick={() => setSelectedTrack(null)}>Cancel</Button>
          </div>
        </section>
      )}
    </div>
  );
}
