import { Link } from "wouter";
import { CheckCircle2, Circle, Gift, Loader2, Sparkles, Trophy } from "lucide-react";
import { trpc } from "@/lib/trpc";

type RewardTaskAvailability = {
  status: string;
  currentCount: number;
  targetCount: number;
  pointsReward: number;
};

export function calculateAvailableTaskPoints(tasks: ReadonlyArray<RewardTaskAvailability>): number {
  return tasks
    .filter(task => task.status !== "completed" && task.currentCount < task.targetCount)
    .reduce((sum, task) => sum + task.pointsReward, 0);
}

export default function TasksRewards() {
  const tasks = trpc.music.getTasks.useQuery();
  const account = trpc.engagement.getUserPoints.useQuery();
  const tierRewards = trpc.advancedPoints.getTierRewards.useQuery();

  if (tasks.isLoading || account.isLoading || tierRewards.isLoading) {
    return <main className="flex min-h-[420px] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-violet-200" /></main>;
  }

  if (tasks.error || account.error || tierRewards.error) {
    return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Tasks and rewards are unavailable</h1><p className="mt-3 text-slate-300">Your account progress could not be loaded. Please retry shortly.</p></main>;
  }

  const taskList = tasks.data ?? [];
  const totalPoints = account.data?.totalPoints ?? 0;
  const tier = account.data?.tier ?? tierRewards.data?.currentTier ?? "Bronze";
  const completedCount = taskList.filter(task => task.status === "completed" || task.currentCount >= task.targetCount).length;
  const availablePoints = calculateAvailableTaskPoints(taskList);

  return <main className="mx-auto w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Sparkles className="h-4 w-4" /> Account progress</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Tasks &amp; Rewards</h1><p className="mt-3 text-sm leading-6 text-slate-300">Task progress is updated only after eligible Streama activity. There are no browser-side progress or reward controls.</p></header><section className="mt-8 grid gap-4 sm:grid-cols-3"><article className="rounded-2xl border border-violet-200/20 bg-gradient-to-br from-violet-300/15 to-slate-950 p-5"><p className="text-sm font-semibold text-violet-100">Current balance</p><p className="mt-2 text-3xl font-black">{totalPoints.toLocaleString()} <span className="text-base text-slate-300">points</span></p><p className="mt-2 text-sm text-slate-400">Current tier: {tier}</p></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><Trophy className="h-6 w-6 text-amber-200" /><p className="mt-4 text-3xl font-black">{completedCount}/{taskList.length}</p><p className="mt-1 text-sm text-slate-400">completed tasks</p></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><Gift className="h-6 w-6 text-emerald-200" /><p className="mt-4 text-3xl font-black">{availablePoints.toLocaleString()}</p><p className="mt-1 text-sm text-slate-400">points available from active tasks</p></article></section><section className="mt-7 rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-black">Your current tasks</h2><p className="mt-1 text-sm text-slate-400">Progress reflects only persisted activity on your account.</p></div><Link href="/points-dashboard" className="rounded-lg border border-violet-200/30 px-3 py-2 text-sm font-bold text-violet-100">Points Dashboard</Link></div>{taskList.length ? <div className="mt-5 grid gap-3 lg:grid-cols-2">{taskList.map(task => { const current = Math.min(task.currentCount, task.targetCount); const completed = task.status === "completed" || current >= task.targetCount; const progress = Math.round((current / Math.max(task.targetCount, 1)) * 100); return <article key={task.taskType} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><div className="flex items-start gap-3">{completed ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />}<div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{task.taskName}</h3><span className="text-sm font-black text-violet-100">+{task.pointsReward}</span></div><p className="mt-1 text-sm text-slate-400">{task.description}</p><div className="mt-4 flex items-center justify-between text-xs font-semibold text-slate-300"><span>{current.toLocaleString()} / {task.targetCount.toLocaleString()}</span><span>{completed ? "Completed" : `${progress}% complete`}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full ${completed ? "bg-emerald-200" : "bg-violet-200"}`} style={{ width: `${progress}%` }} /></div></div></div></article>; })}</div> : <p className="mt-6 text-sm text-slate-400">No reward tasks are available for this account right now.</p>}</section><section className="mt-7 rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><h2 className="text-xl font-black">Current tier rewards</h2><p className="mt-1 text-sm text-slate-400">These rewards are defined by the server for your current tier.</p><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{tierRewards.data?.rewards?.length ? tierRewards.data.rewards.map(reward => <article key={reward.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="font-bold">{reward.name}</p><p className="mt-1 text-xs uppercase tracking-wide text-violet-200">{reward.type}</p></article>) : <p className="text-sm text-slate-400">No rewards are currently available for this tier.</p>}</div></section></main>;
}
