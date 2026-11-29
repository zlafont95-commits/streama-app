/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * The history procedure is protected and scoped to the signed-in user, so this
 * surface represents personal listening activity rather than a public feed.
 */
import { useState } from "react";
import { Clock3, Headphones, Loader2, Music2 } from "lucide-react";
import Pagination from "@/components/Pagination";
import { trpc } from "@/lib/trpc";

const PAGE_SIZE = 25;

function formatDuration(seconds: number | null) {
  if (!seconds || seconds < 1) return "Duration unavailable";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function ListeningActivity() {
  const [page, setPage] = useState(1);
  const activity = trpc.history.getAll.useQuery({ limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }, { staleTime: 10_000 });

  if (activity.isLoading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-200"><Loader2 className="h-5 w-5 animate-spin text-violet-200" /> Loading your private listening activity…</main>;
  if (activity.error) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100"><h1 className="text-2xl font-bold">Listening activity is temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">Refresh to retrieve your account’s persisted listening history.</p></section></main>;

  const history = activity.data?.history ?? [];
  const total = activity.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return <main className="mx-auto min-h-[70vh] w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Headphones className="h-4 w-4" /> Private account activity</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Listening Activity</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Your recently played tracks, shown only for your signed-in Streama account. This page does not expose friends’ or other members’ listening histories.</p></header><section className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80"><header className="flex items-center justify-between border-b border-white/10 px-6 py-4"><div><h2 className="font-bold">Recent plays</h2><p className="mt-1 text-sm text-slate-400">{total} saved listening records</p></div><Clock3 className="h-5 w-5 text-violet-200" /></header>{history.length ? <><div className="divide-y divide-white/5">{history.map(item => <article key={item.id} className="flex items-center gap-4 px-6 py-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-200/10 text-violet-100"><Music2 className="h-5 w-5" /></div><div className="min-w-0 flex-1"><h3 className="truncate font-semibold">{item.songTitle}</h3><p className="mt-1 truncate text-sm text-slate-400">{item.artist}{item.album ? ` · ${item.album}` : ""}</p></div><div className="shrink-0 text-right"><p className="text-sm font-medium">{formatDuration(item.duration)}</p><p className="mt-1 text-xs text-slate-400">{item.playedAt.toLocaleDateString()}</p></div></article>)}</div>{totalPages > 1 && <Pagination currentPage={Math.min(page, totalPages)} totalPages={totalPages} onPageChange={nextPage => setPage(Math.max(1, Math.min(nextPage, totalPages)))} isLoading={activity.isFetching} />}</> : <div className="px-6 py-14 text-center"><Music2 className="mx-auto h-9 w-9 text-violet-200/70" /><h2 className="mt-4 text-lg font-bold">No listening activity yet</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">Play a track in Streama and it will appear here as part of your private listening history.</p></div>}</section></main>;
}
