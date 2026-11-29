/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { trpc } from '@/lib/trpc';
import { Award, History, Loader2, ShieldCheck, Zap } from 'lucide-react';
import { formatDate } from 'date-fns';
import { useCallback } from 'react';
import { useRealtimeSubscription } from '@/hooks/useRealtimeSubscription';

export default function PointsDashboard() {
  const utils = trpc.useUtils();
  const points = trpc.engagement.getUserPoints.useQuery();
  const transactions = trpc.engagement.getPointsTransactions.useQuery({ limit: 50, offset: 0 });
  const refreshPoints = useCallback((update: unknown) => {
    if (typeof update === 'object' && update !== null && 'type' in update && update.type === 'points') {
      void Promise.all([utils.engagement.getUserPoints.invalidate(), utils.engagement.getPointsTransactions.invalidate()]);
    }
  }, [utils.engagement]);
  const livePoints = useRealtimeSubscription({ channels: [], onUpdate: refreshPoints });

  if (points.isLoading || transactions.isLoading) return <main className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-yellow-300" /></main>;
  if (points.error || transactions.error) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Points are unavailable</h1><p className="mt-3 text-slate-300">Your authenticated point balance or transaction history could not be loaded. Please retry shortly.</p></main>;

  const pointBalance = points.data?.totalPoints ?? 0;
  const tier = points.data?.tier ?? 'Unavailable';
  const history = transactions.data?.transactions ?? [];

  return <main className="mx-auto w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-yellow-200"><Zap className="h-4 w-4" /> Account points</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your recorded points</h1><p className="mt-3 text-sm leading-6 text-slate-300">This page displays your persisted account balance and transaction history only. Streama does not manufacture streaks, monthly totals, public ranks, points animations, rewards, or redemptions here.</p><p className="mt-2 text-xs font-semibold text-slate-400">{livePoints.isConnected ? 'Live private points updates connected' : 'Live private points updates reconnecting'}</p></header><section className="mt-8 grid gap-4 sm:grid-cols-2"><article className="rounded-2xl border border-yellow-300/25 bg-yellow-300/[0.07] p-6"><Zap className="h-6 w-6 text-yellow-200" /><p className="mt-5 text-sm text-slate-300">Recorded balance</p><p className="mt-1 text-4xl font-black text-yellow-100">{pointBalance.toLocaleString()}</p></article><article className="rounded-2xl border border-violet-300/25 bg-violet-300/[0.07] p-6"><Award className="h-6 w-6 text-violet-200" /><p className="mt-5 text-sm text-slate-300">Current tier</p><p className="mt-1 text-4xl font-black text-violet-100">{tier}</p><p className="mt-2 text-xs leading-5 text-slate-400">Tier is derived from your persisted balance. Public rankings remain unavailable until a consented visibility model exists.</p></article></section><section className="mt-8 rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><div className="flex items-center gap-3"><History className="h-5 w-5 text-cyan-200" /><div><h2 className="text-xl font-black">Transaction history</h2><p className="mt-1 text-sm text-slate-400">{history.length} persisted record{history.length === 1 ? '' : 's'}</p></div></div>{history.length ? <div className="mt-5 divide-y divide-white/10">{history.map(transaction => <article key={transaction.id} className="flex flex-wrap items-start justify-between gap-3 py-4"><div><p className="font-semibold">{transaction.description || transaction.source || 'Points transaction'}</p><p className="mt-1 text-xs text-slate-500">{formatDate(new Date(transaction.createdAt), 'MMM dd, yyyy')} · {transaction.type}</p></div><p className={`font-black ${transaction.amount < 0 ? 'text-rose-200' : 'text-emerald-200'}`}>{transaction.amount > 0 ? '+' : ''}{transaction.amount.toLocaleString()}</p></article>)}</div> : <div className="mt-6 rounded-xl border border-dashed border-white/15 px-5 py-10 text-center text-sm leading-6 text-slate-400">No persisted points transactions are available yet.</div>}</section><p className="mt-7 flex gap-2 text-sm leading-6 text-slate-400"><ShieldCheck className="h-5 w-5 shrink-0 text-emerald-200" /> Points awards, transfers, challenges, referrals, public leaderboards, and rewards require verified server-side event or fulfillment systems and are not activated by this page.</p></main>;
}
