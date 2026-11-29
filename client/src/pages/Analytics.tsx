/*
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { trpc } from "@/lib/trpc";
import { BarChart3, Clock3, Headphones, Loader2, Music2, Video } from "lucide-react";

function Metric({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Music2 }) {
  return <article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><Icon className="h-6 w-6 text-violet-200" /><p className="mt-4 text-3xl font-black text-slate-50">{value.toLocaleString()}</p><p className="mt-1 text-sm text-slate-400">{label}</p></article>;
}

export default function Analytics() {
  const accountAnalytics = trpc.analytics.getAnalytics.useQuery();

  if (accountAnalytics.isLoading) return <main className="flex min-h-[420px] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-violet-200" /></main>;
  if (accountAnalytics.error) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Analytics are unavailable</h1><p className="mt-3 text-slate-300">Your authenticated account analytics could not be loaded. Please retry shortly.</p></main>;
  if (!accountAnalytics.data) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><BarChart3 className="h-4 w-4" /> Account analytics</p><h1 className="mt-3 text-3xl font-black">No verified analytics yet</h1><p className="mt-3 leading-7 text-slate-300">Streama has not recorded account analytics for you yet. The dashboard will display only persisted server-side activity; it does not create placeholder listens, users, tracks, trends, or growth claims.</p></main>;

  const data = accountAnalytics.data;
  return <main className="mx-auto w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><BarChart3 className="h-4 w-4" /> Account analytics</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your recorded activity</h1><p className="mt-3 text-sm leading-6 text-slate-300">These are persisted account totals. Streama does not estimate growth, synthesize listening trends, or use browser-provided activity values.</p></header><section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Metric label="Songs streamed" value={data.totalSongsStreamed} icon={Music2} /><Metric label="Videos watched" value={data.totalVideosWatched} icon={Video} /><Metric label="Podcasts listened" value={data.totalPodcastsListened} icon={Headphones} /><Metric label="Points earned" value={data.totalPointsEarned} icon={Clock3} /></section><section className="mt-7 grid gap-4 sm:grid-cols-2"><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><h2 className="text-lg font-black">Account totals</h2><dl className="mt-4 space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-400">Points spent</dt><dd className="font-bold">{data.totalPointsSpent.toLocaleString()}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-400">Groups joined</dt><dd className="font-bold">{data.totalGroupsJoined.toLocaleString()}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-400">Platforms connected</dt><dd className="font-bold">{data.totalPlatformsConnected.toLocaleString()}</dd></div></dl></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><h2 className="text-lg font-black">Data boundary</h2><p className="mt-3 text-sm leading-6 text-slate-300">Cross-account comparisons and public activity leaderboards are unavailable until Streama has a privacy-reviewed visibility policy and verified analytics event pipeline.</p></article></section></main>;
}
