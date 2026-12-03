/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * For licensing inquiries, contact: zlafont95@gmail.com
 */

import { Link } from "wouter";
import { useCallback } from "react";
import {
  ArrowUpRight,
  Loader2,
  Music2,
  Radio,
  Sparkles,
  Tv,
  UsersRound,
  Video,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import ContentGrid from "@/components/ContentGrid";
import { useMultipleContentUpdates } from "@/hooks/useRealtimeSubscription";

const accents = ["cyan", "purple", "green", "yellow", "pink"] as const;

function LoadingSection() {
  return (
    <div className="flex min-h-40 items-center justify-center" aria-busy="true">
      <Loader2 className="h-7 w-7 animate-spin text-cyan-200" />
    </div>
  );
}

function EmptySection({ children }: { children: React.ReactNode }) {
  return (
    <div className="glass-card rounded-2xl border-dashed border-white/15 px-5 py-10 text-center text-sm leading-6 text-slate-300">
      {children}
    </div>
  );
}

function ErrorSection({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200/20 bg-rose-300/[0.06] px-5 py-10 text-center text-sm leading-6 text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
    >
      {children}
    </div>
  );
}

function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-sm font-bold text-cyan-100 transition hover:border-cyan-200/30 hover:bg-cyan-300/10 hover:text-cyan-50"
    >
      {children}
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}

export default function Home() {
  const { user } = useAuth();
  const tracks = trpc.realtimeContent.getTracks.useQuery();
  const playlists = trpc.realtimeContent.getPlaylists.useQuery();
  const videos = trpc.realtimeContent.getVideos.useQuery();
  const liveNow = trpc.realtimeContent.getLiveNow.useQuery(undefined, {
    refetchInterval: 15_000,
  });
  const activity = trpc.realtimeContent.getActivity.useQuery();
  const utils = trpc.useUtils();

  const refreshHome = useCallback(
    (update: { type: string }) => {
      if (!["track", "video", "playlist", "activity"].includes(update.type)) return;
      void Promise.all([
        utils.realtimeContent.getTracks.invalidate(),
        utils.realtimeContent.getPlaylists.invalidate(),
        utils.realtimeContent.getVideos.invalidate(),
        utils.realtimeContent.getLiveNow.invalidate(),
        utils.realtimeContent.getActivity.invalidate(),
      ]);
    },
    [utils]
  );

  useMultipleContentUpdates(["track", "video", "playlist", "activity"], refreshHome);

  const trackItems = (tracks.data?.data ?? []).slice(0, 8).map((item, idx) => ({
    id: String(item.id),
    title: item.title,
    subtitle: item.artist ?? "Creator Track",
    type: "track" as const,
    accent: accents[idx % accents.length],
    href: "/music",
  }));

  const playlistItems = (playlists.data?.data ?? []).slice(0, 8).map((item, idx) => ({
    id: String(item.id),
    title: item.name,
    subtitle: item.description || "Public playlist",
    type: "playlist" as const,
    accent: accents[(idx + 1) % accents.length],
    href: "/playlists",
  }));

  const videoItems = (videos.data?.data ?? []).slice(0, 8).map((item, idx) => ({
    id: String(item.id),
    title: item.title,
    subtitle: item.description || "Published video",
    type: "video" as const,
    accent: accents[(idx + 2) % accents.length],
    href: "/videos",
  }));

  const liveSnapshot = liveNow.data?.data;
  const liveRooms = liveSnapshot?.rooms ?? [];
  const onlineUsersCount = liveSnapshot?.onlineUsersCount ?? 0;
  const liveRoomsCount = liveSnapshot?.liveRoomsCount ?? 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="glass-surface relative mb-8 overflow-hidden rounded-3xl p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-300/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-violet-400/15 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-300/10 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-100">
              <Sparkles className="h-3.5 w-3.5" /> Your Streama home
            </div>
            <h1 className="max-w-3xl text-3xl font-black tracking-[-0.04em] text-white sm:text-5xl">
              Welcome{user?.name ? `, ${user.name}` : ""} to Streama
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Your live window into real-time rooms, published music, video, collections, and the account activity that matters to you.
            </p>
          </div>

          <div className="grid grid-cols-2 divide-x divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-black/25 text-center backdrop-blur-md sm:grid-cols-4 sm:divide-y-0">
            <div className="px-4 py-3">
              <p className="flex items-center justify-center gap-1.5 text-lg font-black text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                {onlineUsersCount}
              </p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Online
              </p>
            </div>
            <div className="px-4 py-3">
              <p className="text-lg font-black text-amber-200">{liveRoomsCount}</p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Live Rooms
              </p>
            </div>
            <div className="px-4 py-3">
              <p className="text-lg font-black text-cyan-100">{trackItems.length}</p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Tracks
              </p>
            </div>
            <div className="px-4 py-3">
              <p className="text-lg font-black text-rose-100">{videoItems.length}</p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Videos
              </p>
            </div>
          </div>
        </div>
      </header>

      <section className="glass-card mb-8 rounded-3xl p-5 sm:p-6" aria-labelledby="home-live-heading">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-emerald-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" /> Real-Time Broadcasts
            </p>
            <h2 id="home-live-heading" className="mt-1 text-2xl font-black tracking-tight">
              Live now on Streama
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SectionLink href="/watch-party">Start watch party</SectionLink>
            <SectionLink href="/streaming-groups">Streaming groups</SectionLink>
          </div>
        </div>

        {liveNow.isLoading ? (
          <LoadingSection />
        ) : liveNow.isError ? (
          <ErrorSection>
            Live rooms could not be loaded right now. Try opening Watch Party or Streaming Groups directly.
          </ErrorSection>
        ) : liveRooms.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {liveRooms.map((room) => (
              <Link
                key={room.id}
                href={room.href}
                className="glass-interactive group flex flex-col justify-between rounded-2xl border border-white/10 bg-black/20 p-5 transition hover:border-emerald-300/35 hover:bg-emerald-300/[0.06]"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-200">
                      <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-300" />
                      {room.isPlaying ? "On Air" : "Live Lobby"}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {room.kind === "watch_party"
                        ? "Watch Party"
                        : room.kind === "streaming_group"
                        ? "Audio Room"
                        : "Video Room"}
                    </span>
                  </div>
                  <h3 className="line-clamp-1 text-lg font-bold text-white group-hover:text-emerald-200">
                    {room.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-300">{room.subtitle}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs font-bold text-cyan-100">
                  <span className="inline-flex items-center gap-1.5">
                    <Tv className="h-3.5 w-3.5 text-emerald-300" />
                    Updated {new Date(room.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-200">
                    Join live <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptySection>
            <Radio className="mx-auto mb-3 h-7 w-7 text-emerald-300/60" />
            <p className="font-semibold text-white">No public rooms are live at this exact second.</p>
            <p className="mt-1 text-slate-400">
              Launch a Watch Party, open a Streaming Group, or start a Video Chat room to go live in real time.
            </p>
          </EmptySection>
        )}
      </section>

      <section className="glass-card mb-8 rounded-3xl p-5 sm:p-6" aria-labelledby="home-tracks-heading">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-cyan-200">Music</p>
            <h2 id="home-tracks-heading" className="mt-1 text-2xl font-black tracking-tight">Published tracks</h2>
          </div>
          <SectionLink href="/music">Browse music</SectionLink>
        </div>
        {tracks.isLoading ? <LoadingSection /> : tracks.isError ? <ErrorSection>The published track catalog could not be loaded.</ErrorSection> : trackItems.length ? <ContentGrid items={trackItems} columns={4} /> : <EmptySection><Music2 className="mx-auto mb-3 h-7 w-7 text-cyan-200/50" />No published track catalog is available yet.</EmptySection>}
      </section>

      <section className="glass-card mb-8 rounded-3xl p-5 sm:p-6" aria-labelledby="home-playlists-heading">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-violet-200">Collections</p>
            <h2 id="home-playlists-heading" className="mt-1 text-2xl font-black tracking-tight">Playlists</h2>
          </div>
          <SectionLink href="/playlists">Open playlists</SectionLink>
        </div>
        {playlists.isLoading ? <LoadingSection /> : playlists.isError ? <ErrorSection>Public playlists could not be loaded.</ErrorSection> : playlistItems.length ? <ContentGrid items={playlistItems} columns={4} /> : <EmptySection>No public playlists are available yet.</EmptySection>}
      </section>

      <section className="glass-card mb-8 rounded-3xl p-5 sm:p-6" aria-labelledby="home-videos-heading">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-rose-200">Video</p>
            <h2 id="home-videos-heading" className="mt-1 text-2xl font-black tracking-tight">Published videos</h2>
          </div>
          <SectionLink href="/videos">Browse videos</SectionLink>
        </div>
        {videos.isLoading ? <LoadingSection /> : videos.isError ? <ErrorSection>The published video catalog could not be loaded.</ErrorSection> : videoItems.length ? <ContentGrid items={videoItems} columns={4} /> : <EmptySection><Video className="mx-auto mb-3 h-7 w-7 text-rose-200/50" />No published videos are available yet.</EmptySection>}
      </section>

      <section className="glass-card rounded-3xl p-5 sm:p-6" aria-labelledby="home-activity-heading">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald-200">Account</p>
            <h2 id="home-activity-heading" className="mt-1 text-2xl font-black tracking-tight">Your recent activity</h2>
          </div>
          <SectionLink href="/analytics">Open analytics</SectionLink>
        </div>
        {activity.isLoading ? <LoadingSection /> : activity.isError ? <ErrorSection>Account activity could not be loaded.</ErrorSection> : (activity.data?.data ?? []).length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {activity.data!.data.map((item) => (
              <article key={item.id} className="glass-interactive rounded-2xl border border-white/10 bg-black/15 p-5">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-emerald-200/15 bg-emerald-300/10 text-emerald-100">
                    <UsersRound className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold tracking-tight">{item.activityType} activity</p>
                    <p className="mt-1 text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-300">{item.title}{item.detail ? ` · ${item.detail}` : ""}</p>
              </article>
            ))}
          </div>
        ) : <EmptySection>There is no account activity to show yet.</EmptySection>}
      </section>
    </main>
  );
}
