/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 * This page renders authenticated, server-owned points and tier reward data.
 */
import { Award, CheckCircle2, Loader2, Sparkles, Trophy } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

const tierThresholds = [{ name: "Bronze", points: 0 }, { name: "Silver", points: 5_000 }, { name: "Gold", points: 15_000 }, { name: "Platinum", points: 30_000 }];

export default function ConnectivityRewards() {
  const account = trpc.engagement.getUserPoints.useQuery();
  const rewards = trpc.advancedPoints.getTierRewards.useQuery();
  if (account.isLoading || rewards.isLoading) return <div className="flex min-h-[420px] items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-violet-300" /></div>;
  if (account.error || rewards.error) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Rewards unavailable</h1><p className="mt-3 text-slate-300">Your rewards could not be loaded right now. Please retry shortly.</p></main>;
  const totalPoints = account.data?.totalPoints || 0;
  const tier = account.data?.tier || rewards.data?.currentTier || "Bronze";
  const currentIndex = Math.max(tierThresholds.findIndex(item => item.name === tier), 0);
  const nextTier = tierThresholds[currentIndex + 1];
  const currentStart = tierThresholds[currentIndex].points;
  const progress = nextTier ? Math.min(100, Math.round(((totalPoints - currentStart) / (nextTier.points - currentStart)) * 100)) : 100;
  return <main className="mx-auto w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Sparkles className="h-4 w-4" /> Authenticated rewards</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Rewards &amp; Progress</h1><p className="mt-3 text-sm leading-6 text-slate-300">Your points, tier, and current rewards are loaded from your Streama account. Reward availability can change with your tier.</p></header>
    <section className="mt-8 grid gap-5 md:grid-cols-[1.15fr_0.85fr]"><article className="rounded-2xl border border-violet-200/20 bg-gradient-to-br from-violet-300/15 via-slate-950 to-slate-950 p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-violet-100">Current tier</p><h2 className="mt-2 text-3xl font-black">{tier}</h2><p className="mt-2 text-sm text-slate-300">{totalPoints.toLocaleString()} total points</p></div><Trophy className="h-10 w-10 text-violet-200" /></div>{nextTier ? <div className="mt-7"><div className="flex justify-between text-xs font-semibold text-slate-300"><span>{currentStart.toLocaleString()} points</span><span>{nextTier.name} at {nextTier.points.toLocaleString()}</span></div><div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-violet-200" style={{ width: `${progress}%` }} /></div><p className="mt-3 text-sm text-slate-300">{Math.max(0, nextTier.points - totalPoints).toLocaleString()} points to {nextTier.name}.</p></div> : <p className="mt-7 text-sm text-violet-100">You have reached the highest currently defined tier.</p>}</article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><Award className="h-8 w-8 text-amber-200" /><h2 className="mt-4 text-xl font-black">Keep earning</h2><p className="mt-2 text-sm leading-6 text-slate-300">Track eligible activities and account progress in the Points Dashboard. Points do not represent cash, ownership, or a guaranteed monetary value.</p><Link href="/points-dashboard" className="mt-5 inline-flex rounded-lg bg-violet-200 px-4 py-2 text-sm font-black text-slate-950">Open Points Dashboard</Link></article></section>
    <section className="mt-7 rounded-2xl border border-white/10 bg-slate-950/80 p-6"><div className="flex items-center gap-3"><CheckCircle2 className="h-6 w-6 text-emerald-200" /><div><h2 className="text-xl font-black">Your current tier rewards</h2><p className="mt-1 text-sm text-slate-400">Available rewards are server-defined for your current account tier.</p></div></div><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rewards.data?.rewards?.length ? rewards.data.rewards.map(reward => <article key={reward.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-sm font-bold">{reward.name}</p><p className="mt-1 text-xs uppercase tracking-wide text-violet-200">{reward.type}</p></article>) : <p className="text-sm text-slate-400">No rewards are available for this tier yet.</p>}</div></section></main>;
}
