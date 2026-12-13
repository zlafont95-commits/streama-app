/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * Licensing inquiries: zlafont95@gmail.com
 */

import { Link, useRoute } from "wouter";
import { ArrowLeft, Clock3, Radio } from "lucide-react";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { trpc } from "@/lib/trpc";

type EpisodeRouteParams = {
  podcastId: string;
  episodeId: string;
};

function positiveInteger(value: string | undefined) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function formatDuration(durationSeconds: number | null) {
  if (!durationSeconds || durationSeconds < 1) return "Duration not recorded";
  const minutes = Math.floor(durationSeconds / 60);
  const seconds = durationSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export default function PodcastEpisode() {
  const [, params] = useRoute<EpisodeRouteParams>("/podcasts/:podcastId/episodes/:episodeId");
  const podcastId = positiveInteger(params?.podcastId);
  const episodeId = positiveInteger(params?.episodeId);
  const canLoad = podcastId !== null && episodeId !== null;
  const episodesQuery = trpc.podcast.getSeriesEpisodes.useQuery(
    { podcastId: podcastId ?? 0, limit: 100, offset: 0 },
    { enabled: canLoad },
  );
  const episodeData = episodesQuery.data?.find((ep) => ep.id === episodeId) ?? (episodesQuery.data ? null : undefined);
  const episodeQuery = { data: episodeData, isLoading: episodesQuery.isLoading, error: episodesQuery.error };

  if (!canLoad || episodeQuery.data === null) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-12 text-slate-100 sm:px-6 lg:py-16">
        <Link href="/podcasts" className="inline-flex items-center gap-2 text-sm font-bold text-amber-200 hover:text-amber-100">
          <ArrowLeft className="h-4 w-4" /> Back to podcasts
        </Link>
        <section className="mt-8 rounded-3xl border border-white/10 bg-slate-950/80 p-6 sm:p-8">
          <h1 className="text-2xl font-black">Podcast episode unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">This episode is not currently published or the notification link is no longer valid.</p>
        </section>
      </main>
    );
  }

  if (episodeQuery.isLoading) {
    return <LoadingSkeleton count={1} type="list" height="240px" />;
  }

  if (episodeQuery.error) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-12 text-slate-100 sm:px-6 lg:py-16">
        <Link href="/podcasts" className="inline-flex items-center gap-2 text-sm font-bold text-amber-200 hover:text-amber-100">
          <ArrowLeft className="h-4 w-4" /> Back to podcasts
        </Link>
        <section className="mt-8 rounded-3xl border border-rose-300/20 bg-rose-400/10 p-6 sm:p-8">
          <h1 className="text-2xl font-black">Podcast episode unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-rose-100">The published episode details could not be loaded. Please return to the podcast library and try again.</p>
        </section>
      </main>
    );
  }

  const episode = episodeQuery.data;
  if (!episode) return null;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <Link href="/podcasts" className="inline-flex items-center gap-2 text-sm font-bold text-amber-200 hover:text-amber-100">
        <ArrowLeft className="h-4 w-4" /> Back to podcasts
      </Link>
      <article className="mt-6 overflow-hidden rounded-3xl border border-amber-300/15 bg-slate-950/80 shadow-[0_24px_80px_rgba(0,0,0,0.24)]">
        {episode.coverArtUrl ? <img src={episode.coverArtUrl} alt="" className="h-56 w-full object-cover opacity-80" /> : <div className="flex h-40 items-center justify-center bg-amber-300/10"><Radio className="h-12 w-12 text-amber-200/70" aria-hidden="true" /></div>}
        <div className="p-6 sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-200/80">{episode.podcastTitle}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{episode.title}</h1>
          <p className="mt-3 text-sm text-slate-400">Episode {episode.episodeNumber} · {formatDuration(episode.durationSeconds)}{episode.publishedAt ? ` · Published ${new Date(episode.publishedAt).toLocaleDateString()}` : ""}</p>
          <p className="mt-6 whitespace-pre-wrap text-sm leading-7 text-slate-300">{episode.description || "No episode description has been published."}</p>
          <div className="mt-7 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-400"><Clock3 className="h-4 w-4 text-amber-200" /> Playback remains available only through Streama’s authorized media-delivery path.</div>
        </div>
      </article>
    </main>
  );
}
