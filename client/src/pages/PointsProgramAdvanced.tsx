/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Advanced rewards data is authenticated and read from Streama's points and
 * achievement services; no user rewards or leaderboard ranks are simulated.
 */
import { Award, Crown, Loader2, Medal, Sparkles, Trophy } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function PointsProgramAdvanced() {
  const tierRewards = trpc.advancedPoints.getTierRewards.useQuery(undefined, { staleTime: 30_000 });
  const achievements = trpc.advancedPoints.getMyAchievements.useQuery(undefined, { staleTime: 30_000 });
  const weeklyLeaderboard = trpc.advancedPoints.getWeeklyLeaderboard.useQuery({ limit: 5 }, { staleTime: 30_000 });
  const isLoading = tierRewards.isLoading || achievements.isLoading || weeklyLeaderboard.isLoading;
  const hasError = tierRewards.error || achievements.error || weeklyLeaderboard.error;

  if (isLoading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-200"><Loader2 className="h-5 w-5 animate-spin text-amber-200" /> Loading your Streama rewards…</main>;
  if (hasError) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4 py-10"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100"><h1 className="text-2xl font-bold">Rewards are temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">Your points status has not changed. Refresh to try retrieving current rewards and progress again.</p></section></main>;

  const unlocked = achievements.data?.unlocked ?? [];
  const locked = achievements.data?.locked ?? [];
  const completion = achievements.data?.completionPercentage ?? 0;
  const currentTier = tierRewards.data?.currentTier?.trim();

  return <main className="mx-auto min-h-[65vh] w-full max-w-7xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
    <header className="rounded-3xl border border-amber-200/15 bg-gradient-to-r from-amber-300/15 via-violet-300/10 to-transparent px-6 py-8 sm:px-9"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-amber-100"><Sparkles className="h-4 w-4" /> Streama rewards</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your points and verified milestones.</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">Achievement progress is retrieved from persisted Streama records. Tier benefits and public points leaderboards remain unavailable until their fulfillment and consented-visibility requirements are verified. Points are never calculated in this browser.</p></header>
    <div className="mt-7 grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
      <section className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-[0.14em] text-violet-200">Current standing</p><h2 className="mt-2 flex items-center gap-2 text-2xl font-black"><Crown className="h-6 w-6 text-amber-200" /> {currentTier || "Tier unavailable"}</h2></div><span className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold">{Math.round(completion)}% achievements</span></div><div className="mt-6 grid gap-3 sm:grid-cols-2">{tierRewards.data?.rewards?.length ? tierRewards.data.rewards.map(reward => <article key={reward.id} className="rounded-xl bg-white/[0.06] p-4"><Award className="h-5 w-5 text-amber-200" /><h3 className="mt-3 font-bold">{reward.name}</h3><p className="mt-1 text-sm text-slate-400 capitalize">{reward.type} · Available at your tier</p></article>) : <p className="text-sm text-slate-400">No tier rewards are available yet.</p>}</div></section>
      <section className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><div className="flex items-center gap-2"><Trophy className="h-5 w-5 text-cyan-200" /><h2 className="font-bold">Points leaderboard</h2></div><p className="mt-4 rounded-xl bg-white/[0.05] p-4 text-sm leading-6 text-slate-400">{weeklyLeaderboard.data?.message ?? "Points leaderboards are unavailable until Streama implements consented visibility and safe public profile projections."}</p></section>
    </div>
    <section className="mt-5 rounded-2xl border border-white/10 bg-slate-950/80 p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-[0.14em] text-cyan-200">Achievement progress</p><h2 className="mt-2 text-2xl font-black">{achievements.data?.totalUnlocked ?? 0} of {achievements.data?.totalAchievements ?? 0} unlocked</h2></div><Medal className="h-8 w-8 text-violet-200" /></div><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-cyan-200 to-violet-300" style={{ width: `${Math.max(0, Math.min(100, completion))}%` }} /></div><div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[...unlocked.map(entry => ({ achievement: entry.achievement, unlocked: true })), ...locked.map(achievement => ({ achievement, unlocked: false }))].slice(0, 12).map(entry => <article key={entry.achievement.id} className={`rounded-xl p-4 ${entry.unlocked ? "bg-emerald-300/10" : "bg-white/[0.05]"}`}><div className="flex items-center justify-between gap-3"><h3 className="font-bold">{entry.achievement.name}</h3><span className={`rounded-full px-2 py-1 text-xs font-semibold ${entry.unlocked ? "bg-emerald-200 text-slate-950" : "bg-white/10 text-slate-300"}`}>{entry.unlocked ? "Unlocked" : "In progress"}</span></div><p className="mt-2 text-sm leading-5 text-slate-300">{entry.achievement.description || `${entry.achievement.requirement.toLocaleString()} ${entry.achievement.requirementType.replaceAll("_", " ")}`}</p><p className="mt-3 text-xs font-semibold text-amber-100">{entry.achievement.rewardPoints.toLocaleString()} points</p></article>)}</div></section>
  </main>;
}
