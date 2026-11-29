import { Activity, BarChart3, Headphones, Loader2, Music2, Video, WalletCards } from "lucide-react";
import { useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(Math.max(seconds, 0) / 60);
  const remainingSeconds = Math.max(seconds, 0) % 60;
  return `${minutes}m ${remainingSeconds}s`;
};

export default function LiveMetrics() {
  const utils = trpc.useUtils();
  const refreshMetrics = useCallback((update: { type?: string }) => {
    if (update.type !== "points" && update.type !== "payment") return;
    void Promise.all([
      utils.analytics.getAnalytics.invalidate(),
      utils.analytics.getEngagementTrends.invalidate(),
      utils.analytics.getPointsBreakdown.invalidate(),
    ]);
  }, [utils]);
  useRealtimeSubscription({ channels: [], onUpdate: refreshMetrics });
  const analytics = trpc.analytics.getAnalytics.useQuery();
  const trends = trpc.analytics.getEngagementTrends.useQuery();
  const pointSources = trpc.analytics.getPointsBreakdown.useQuery();

  if (analytics.isLoading || trends.isLoading || pointSources.isLoading) {
    return <main className="flex min-h-[420px] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-violet-200" /></main>;
  }

  if (analytics.error || trends.error || pointSources.error) {
    return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Live metrics are unavailable</h1><p className="mt-3 text-slate-300">Your account analytics could not be loaded. Please retry shortly.</p></main>;
  }

  const account = analytics.data;
  if (!account) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">No verified metrics yet</h1><p className="mt-3 leading-7 text-slate-300">Streama has not recorded account analytics for you yet. This page intentionally does not create zero-value analytics records or estimate activity.</p></main>;
  const weekly = trends.data?.summary;
  const sources = Object.entries(pointSources.data ?? {}).sort(([, left], [, right]) => right.total - left.total);
  const cards = [
    { label: "Songs streamed", value: account.totalSongsStreamed, icon: Music2, color: "text-violet-200" },
    { label: "Videos watched", value: account.totalVideosWatched, icon: Video, color: "text-sky-200" },
    { label: "Podcasts listened", value: account.totalPodcastsListened, icon: Headphones, color: "text-emerald-200" },
    { label: "Points earned", value: account.totalPointsEarned, icon: WalletCards, color: "text-amber-200" },
  ];

  return <main className="mx-auto w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Activity className="h-4 w-4" /> Account analytics</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Live Metrics</h1><p className="mt-3 text-sm leading-6 text-slate-300">These metrics are loaded from your authenticated Streama analytics records and recent daily engagement data.</p></header><section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(card => { const Icon = card.icon; return <article key={card.label} className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><Icon className={`h-6 w-6 ${card.color}`} /><p className="mt-4 text-3xl font-black">{card.value.toLocaleString()}</p><p className="mt-1 text-sm text-slate-400">{card.label}</p></article>; })}</section><section className="mt-7 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]"><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><div className="flex items-center gap-3"><BarChart3 className="h-6 w-6 text-sky-200" /><div><h2 className="text-xl font-black">Last seven days</h2><p className="mt-1 text-sm text-slate-400">Aggregated from persisted daily engagement records.</p></div></div><dl className="mt-5 grid grid-cols-2 gap-4 text-sm"><div><dt className="text-slate-400">Streams</dt><dd className="mt-1 text-lg font-black">{weekly?.totalSongsStreamed ?? 0}</dd></div><div><dt className="text-slate-400">Video views</dt><dd className="mt-1 text-lg font-black">{weekly?.totalVideosWatched ?? 0}</dd></div><div><dt className="text-slate-400">Podcasts</dt><dd className="mt-1 text-lg font-black">{weekly?.totalPodcastsListened ?? 0}</dd></div><div><dt className="text-slate-400">Average session</dt><dd className="mt-1 text-lg font-black">{formatDuration(weekly?.averageSessionDuration ?? 0)}</dd></div></dl></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><h2 className="text-xl font-black">Points activity</h2><p className="mt-1 text-sm text-slate-400">Authenticated transaction sources recorded for your account.</p>{sources.length ? <div className="mt-5 divide-y divide-white/10">{sources.map(([source, value]) => <div key={source} className="flex items-center justify-between gap-4 py-3"><div><p className="font-semibold capitalize">{source.replace(/_/g, " ")}</p><p className="mt-1 text-sm text-slate-400">{value.count} recorded transaction{value.count === 1 ? "" : "s"}</p></div><p className={`text-lg font-black ${value.total >= 0 ? "text-emerald-200" : "text-rose-200"}`}>{value.total >= 0 ? "+" : ""}{value.total.toLocaleString()}</p></div>)}</div> : <p className="mt-6 text-sm text-slate-400">No points transactions have been recorded yet.</p>}</article></section></main>;
}
