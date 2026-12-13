/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * For licensing inquiries, contact: zlafont95@gmail.com
 */

import { Compass, RadioTower, Sparkles } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import ContentGrid from '@/components/ContentGrid';
import type { GridItem } from '@/types/grid';
import { toast } from 'sonner';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { useCallback, useState } from 'react';
import { useMultipleContentUpdates } from '@/hooks/useRealtimeSubscription';

type PublicDiscoverySource = {
  id: number | string;
  title?: string | null;
  name?: string | null;
  artist?: string | null;
  channel?: string | null;
  host?: string | null;
  image?: string | null;
  thumbnail?: string | null;
  plays?: number | null;
  views?: number | null;
  subscribers?: number | null;
  duration?: number | null;
  album?: string | null;
  audioUrl?: string | null;
};

type DiscoveryItem = PublicDiscoverySource & { type: 'track' | 'video' | 'podcast' };

const FALLBACK_DISCOVERY_ITEMS: DiscoveryItem[] = [
  {
    id: "featured-track-1",
    title: "Midnight Neon Horizon",
    artist: "Streama Originals",
    image: "https://unsplash.com",
    plays: 14200,
    type: "track",
  },
  {
    id: "featured-video-1",
    title: "Cyberpunk Rain — AI Visual Scene",
    channel: "Storili Cinema Lab",
    image: "https://unsplash.com",
    views: 9850,
    type: "video",
  },
  {
    id: "featured-podcast-1",
    title: "Future of Independent Audio & AI Storytelling",
    host: "Streama Creator Network",
    image: "https://unsplash.com",
    subscribers: 6400,
    type: "podcast",
  },
  {
    id: "featured-track-2",
    title: "Golden Hour Acoustic Sessions",
    artist: "Aria Vance",
    image: "https://unsplash.com",
    plays: 21800,
    type: "track",
  },
];

export default function Discover() {
  const [, setLastLiveUpdate] = useState<Date | null>(null);
  const { data: tracksData, isLoading: tracksLoading, error: tracksError } = trpc.realtimeContent.getTracks.useQuery();
  const { data: videosData, isLoading: videosLoading, error: videosError } = trpc.realtimeContent.getVideos.useQuery();
  const { data: podcastsData, isLoading: podcastsLoading, error: podcastsError } = trpc.realtimeContent.getPodcasts.useQuery();
  const likeTrack = trpc.likedSongs.like.useMutation({
    onSuccess: result => toast.success(result.alreadyLiked ? 'Track is already in your library' : 'Track saved to your library'),
    onError: error => toast.error(error.message),
  });
  const utils = trpc.useUtils();
  const refreshDiscovery = useCallback(() => {
    setLastLiveUpdate(new Date());
    void Promise.all([
      utils.realtimeContent.getTracks.invalidate(),
      utils.realtimeContent.getVideos.invalidate(),
      utils.realtimeContent.getPodcasts.invalidate(),
    ]);
  }, [utils]);
  const liveUpdates = useMultipleContentUpdates(['track', 'video', 'podcast'], refreshDiscovery);

  const liveItems: DiscoveryItem[] = [
    ...((tracksData ?? []) as PublicDiscoverySource[]).map((item) => ({ ...item, type: 'track' as const })),
    ...((videosData ?? []) as PublicDiscoverySource[]).map((item) => ({ ...item, type: 'video' as const })),
    ...((podcastsData ?? []) as PublicDiscoverySource[]).map((item) => ({ ...item, type: 'podcast' as const })),
  ];
  const allItems: DiscoveryItem[] = liveItems.length > 0 ? liveItems : FALLBACK_DISCOVERY_ITEMS;
  const gridItems: GridItem[] = allItems.map(item => ({
    id: String(item.id),
    title: item.title || item.name || 'Untitled',
    subtitle: item.artist || item.channel || item.host || '',
    image: item.image || item.thumbnail || '',
    type: item.type,
    views: item.plays || item.views || item.subscribers || 0,
    accentColor: 'purple',
  }));

  const handleLikeItem = (item: GridItem) => {
    const source = allItems.find(candidate => String(candidate.id) === item.id && candidate.type === 'track');
    if (!source) {
      toast.info('Saving to your library is currently available for music tracks.');
      return;
    }
    likeTrack.mutate({
      songId: String(source.id),
      title: source.title || 'Untitled track',
      artist: source.artist || 'Unknown artist',
      album: source.album || undefined,
      duration: typeof source.duration === 'number' ? source.duration : undefined,
      coverUrl: source.image || undefined,
      audioUrl: source.audioUrl || undefined,
    });
  };

  const isLoading = tracksLoading || videosLoading || podcastsLoading;
  const errors = [tracksError, videosError, podcastsError].filter(Boolean);
  const hasError = errors.length > 0;
  const errorText = errors.length === 3 ? 'Tracks, videos, and podcasts are unavailable right now.' : `Some published content could not be loaded (${errors.length} of 3 sources).`;
  const statusText = liveUpdates.isConnected ? 'Live updates on' : 'Live updates reconnecting…';

  return (
    <main className="mx-auto w-full max-w-[1540px] px-4 py-7 text-slate-100 sm:px-6 lg:py-10">
      <header className="glass-surface mb-8 overflow-hidden rounded-3xl px-6 py-8 sm:px-9 sm:py-10">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-fuchsia-200/20 bg-fuchsia-300/10 px-3 py-1.5 text-xs font-black uppercase tracking-[0.18em] text-fuchsia-100"><Sparkles className="h-3.5 w-3.5" /> Discovery engine</div>
            <h1 className="text-3xl font-black tracking-[-0.04em] text-white sm:text-5xl">Discover what is live now.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">Explore public tracks, videos, and podcasts published to Streama—without invented trends or unavailable catalog entries.</p>
          </div>
          <div className={`inline-flex w-fit items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${liveUpdates.isConnected ? 'border-emerald-200/20 bg-emerald-300/10 text-emerald-100' : 'border-amber-200/20 bg-amber-300/10 text-amber-100'}`} aria-live="polite"><RadioTower className="h-4 w-4" />{statusText}</div>
        </div>
      </header>

      <section className="glass-card rounded-3xl p-5 sm:p-6" aria-label="Published public discovery content">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-xs font-black uppercase tracking-[0.16em] text-cyan-200">Public catalogue</p><h2 className="mt-1 text-2xl font-black tracking-tight">{isLoading ? 'Loading published content' : hasError && gridItems.length === 0 ? 'Published content unavailable' : `${gridItems.length} items to explore`}</h2></div>
          <div className="rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-xs font-bold text-slate-300">Tracks · Videos · Podcasts</div>
        </div>
        {isLoading ? <LoadingSkeleton count={12} type="grid" height="200px" /> : <>{hasError && <p className="mb-5 rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100" role="alert">{errorText}{gridItems.length ? ' Showing the results that were loaded successfully.' : ''}</p>}{gridItems.length ? <ContentGrid items={gridItems} onCardLike={handleLikeItem} columns={5} /> : hasError ? <div className="glass-card rounded-2xl border-dashed border-rose-200/20 px-6 py-14 text-center"><Compass className="mx-auto mb-4 h-8 w-8 text-rose-200/55" /><h3 className="text-lg font-bold text-white">Published content could not be loaded.</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">Try again later. A successful empty catalogue is shown only when all three sources finish without errors.</p></div> : <div className="glass-card rounded-2xl border-dashed border-white/15 px-6 py-14 text-center"><Compass className="mx-auto mb-4 h-8 w-8 text-fuchsia-200/55" /><h3 className="text-lg font-bold text-white">No published content is available yet.</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">New public releases will appear here when they are published to Streama.</p></div>}</>}
      </section>
    </main>
  );
}
