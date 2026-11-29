/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * For licensing inquiries, contact: zlafont95@gmail.com
 */

import { Link } from "wouter";
import { useCallback } from "react";
import { ArrowUpRight, Loader2, Music2, Sparkles, UsersRound, Video } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import ContentGrid from "@/components/ContentGrid";
import { useMultipleContentUpdates } from "@/hooks/useRealtimeSubscription";

const accents = ["cyan", "purple", "green", "yellow", "pink"] as const;

function LoadingSection() {
  return <div className="flex min-h-40 items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-cyan-200" /></div>;
}

function EmptySection({ children }: { children: React.ReactNode }) {
  return <div className="glass-card rounded-2xl border-dashed border-white/15 px-5 py-10 text-center text-sm leading-6 text-slate-300">{children}</div>;
}

function ErrorSection({ children }: { children: React.ReactNode }) {
  return <div role="alert" className="rounded-2xl border border-rose-200/20 bg-rose-300/[0.06] px-5 py-10 text-center text-sm leading-6 text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">{children}</div>;
}

function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="group inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-sm font-bold text-cyan-100 transition hover:border-cyan-200/30 hover:bg-cyan-300/10 hover:text-cyan-50">{children}<ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>;
}

export default function Home() {
  const { user } = useAuth();
  const tracks = trpc.realtimeContent.getTracks.useQuery();
  const playlists = trpc.realtimeContent.getPlaylists.useQuery();
  const videos = trpc.realtimeContent.getVideos.useQuery();
  const activity = trpc.realtimeContent.getActivity.useQuery();
  const utils = trpc.useUtils();
  const refreshHome = useCallback((update: { type: string }) => {
    if (!["track", "video", "playlist", "activity"].includes(update.type)) return;
    void Promise.all([
      utils.realtimeContent.getTracks.invalidate(),
      utils.realtimeContent.getPlaylists.invalidate(),
      utils.realtimeContent.getVideos.invalidate(),
      utils.realtimeContent.getActivity.invalidate(),
    ]);
  }, [utils]);
  useMultipleContentUpdates(["track", "video", "playlist", "activity"], refreshHome);

  const trackItems = (tracks.data?.data ?? []).map((track, index) => ({ id: String(track.id), title: track.title, subtitle: track.artist || "Artist unavailable", type: "track" as const, accentColor: accents[index % accents.length] }));
  const playlistItems = (playlists.data?.data ?? []).map((playlist, index) => ({ id: String(playlist.id), title: playlist.name, subtitle: playlist.description || "Playlist", type: "playlist" as const, accentColor: accents[index % accents.length] }));
  const videoItems = (videos.data?.data ?? []).map((video, index) => ({ id: String(video.id), title: video.title, subtitle: video.artist || "Artist unavailable", type: "video" as const, views: video.views, duration: video.duration ?? undefined, accentColor: accents[index % accents.length] }));

  return (
    <main className="mx-auto w-full max-w-[1540px] px-4 py-7 text-slate-100 sm:px-6 lg:py-10">
      <header className="glass-surface mb-10 overflow-hidden rounded-3xl px-6 py-8 sm:px-9 sm:py-10">
        <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-black uppercase tracking-[0.18em] text-cyan-100"><Sparkles className="h-3.5 w-3.5" /> Your Streama home</div>
            <h1 className="max-w-3xl text-3xl font-black tracking-[-0.04em] text-white sm:text-5xl">Welcome{user?.name ? `, ${user.name}` : " to Streama"}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">Your live window into published music, video, collections, and the account activity that matters to you.</p>
          </div>
          <div className="grid grid-cols-3 divide-x divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-black/20 text-center backdrop-blur-md">
            <div className="px-4 py-3"><p className="text-lg font-black text-cyan-100">{trackItems.length}</p><p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Tracks</p></div>
            <div className="px-4 py-3"><p className="text-lg font-black text-violet-100">{playlistItems.length}</p><p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Lists</p></div>
            <div className="px-4 py-3"><p className="text-lg font-black text-rose-100">{videoItems.length}</p><p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Videos</p></div>
          </div>
        </div>
      </header>

      <section className="glass-card mb-8 rounded-3xl p-5 sm:p-6" aria-labelledby="home-tracks-heading">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[0.16em] text-cyan-200">Music</p><h2 id="home-tracks-heading" className="mt-1 text-2xl font-black tracking-tight">Published tracks</h2></div><SectionLink href="/music">Browse music</SectionLink></div>
        {tracks.isLoading ? <LoadingSection /> : tracks.isError ? <ErrorSection>The published track catalog could not be loaded. Try again from the music library.</ErrorSection> : trackItems.length ? <ContentGrid items={trackItems} columns={4} /> : <EmptySection><Music2 className="mx-auto mb-3 h-7 w-7 text-cyan-200/50" />No published track catalog is available yet.</EmptySection>}
      </section>

      <section className="glass-card mb-8 rounded-3xl p-5 sm:p-6" aria-labelledby="home-playlists-heading">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[0.16em] text-violet-200">Collections</p><h2 id="home-playlists-heading" className="mt-1 text-2xl font-black tracking-tight">Playlists</h2></div><SectionLink href="/playlists">Open playlists</SectionLink></div>
        {playlists.isLoading ? <LoadingSection /> : playlists.isError ? <ErrorSection>Public playlists could not be loaded. Try again from your playlists.</ErrorSection> : playlistItems.length ? <ContentGrid items={playlistItems} columns={4} /> : <EmptySection>No public playlists are available yet.</EmptySection>}
      </section>

      <section className="glass-card mb-8 rounded-3xl p-5 sm:p-6" aria-labelledby="home-videos-heading">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[0.16em] text-rose-200">Video</p><h2 id="home-videos-heading" className="mt-1 text-2xl font-black tracking-tight">Published videos</h2></div><SectionLink href="/videos">Browse videos</SectionLink></div>
        {videos.isLoading ? <LoadingSection /> : videos.isError ? <ErrorSection>The published video catalog could not be loaded. Try again from the video library.</ErrorSection> : videoItems.length ? <ContentGrid items={videoItems} columns={4} /> : <EmptySection><Video className="mx-auto mb-3 h-7 w-7 text-rose-200/50" />No published videos are available yet.</EmptySection>}
      </section>

      <section className="glass-card rounded-3xl p-5 sm:p-6" aria-labelledby="home-activity-heading">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[0.16em] text-emerald-200">Account</p><h2 id="home-activity-heading" className="mt-1 text-2xl font-black tracking-tight">Your recent activity</h2></div><SectionLink href="/analytics">Open analytics</SectionLink></div>
        {activity.isLoading ? <LoadingSection /> : activity.isError ? <ErrorSection>Account activity could not be loaded. Open analytics to try again.</ErrorSection> : (activity.data?.data ?? []).length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{activity.data!.data.map(item => <article key={item.id} className="glass-interactive rounded-2xl border border-white/10 bg-black/15 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"><div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-emerald-200/15 bg-emerald-300/10 text-emerald-100"><UsersRound className="h-5 w-5" /></div><div><p className="font-bold tracking-tight">Recorded {item.activityType} activity</p><p className="mt-1 text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p></div></div><p className="mt-4 text-sm leading-6 text-slate-300">{item.title}{item.detail ? ` · ${item.detail}` : ""}</p></article>)}</div> : <EmptySection>There is no account activity to show yet.</EmptySection>}
      </section>
    </main>
  );
}
