import { useState } from "react";
import { Award, Clipboard, Copy, Loader2, Share2, Users } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function Referrals() {
  const [copied, setCopied] = useState(false);
  const code = trpc.referrals.getMyCode.useQuery();
  const stats = trpc.referrals.getStats.useQuery();
  const referredUsers = trpc.referrals.getReferredUsers.useQuery({ limit: 20, offset: 0 });
  const leaderboard = trpc.referrals.getTopReferrers.useQuery({ limit: 10 });
  const utils = trpc.useUtils();
  const createCode = trpc.referrals.createCode.useMutation({
    onSuccess: async () => {
      await Promise.all([utils.referrals.getMyCode.invalidate(), utils.referrals.getStats.invalidate(), utils.referrals.getReferredUsers.invalidate()]);
      toast.success("Referral code ready");
    },
    onError: error => toast.error(error.message),
  });
  const isLoading = code.isLoading || stats.isLoading || referredUsers.isLoading || leaderboard.isLoading;
  const error = code.error ?? stats.error ?? referredUsers.error ?? leaderboard.error;
  const referralCode = code.data?.referralCode;
  const shareCode = async () => {
    if (!referralCode) return;
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      toast.success("Referral code copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Your browser could not copy the code. Please select it manually.");
    }
  };

  if (isLoading) return <main className="flex min-h-[420px] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-violet-200" /></main>;
  if (error) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Referrals are unavailable</h1><p className="mt-3 text-slate-300">Your referral information could not be loaded. Please retry shortly.</p></main>;

  const referralStats = stats.data;
  const invitedUsers = referredUsers.data ?? [];
  const topReferrers = leaderboard.data ?? [];
  return <main className="mx-auto w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Share2 className="h-4 w-4" /> Member referrals</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Invite friends to Streama</h1><p className="mt-3 text-sm leading-6 text-slate-300">Create one personal referral code, share it privately, and view completed referrals and recorded points bonuses for your account.</p></header><section className="mt-8 grid gap-4 sm:grid-cols-3"><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><Users className="h-6 w-6 text-violet-200" /><p className="mt-4 text-3xl font-black">{referralStats?.completedReferrals ?? 0}</p><p className="mt-1 text-sm text-slate-400">Completed referrals</p></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><Award className="h-6 w-6 text-amber-200" /><p className="mt-4 text-3xl font-black">{(referralStats?.totalBonusEarned ?? 0).toLocaleString()}</p><p className="mt-1 text-sm text-slate-400">Recorded bonus points</p></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><Clipboard className="h-6 w-6 text-emerald-200" /><p className="mt-4 text-3xl font-black">{referralStats?.totalReferrals ?? 0}</p><p className="mt-1 text-sm text-slate-400">Referral records</p></article></section><section className="mt-7 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]"><article className="rounded-2xl border border-violet-200/20 bg-slate-950/80 p-5 sm:p-6"><h2 className="text-xl font-black">Your referral code</h2><p className="mt-2 text-sm leading-6 text-slate-400">A code can be claimed only once per account. You cannot claim your own code.</p>{referralCode ? <div className="mt-5"><div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3"><code className="min-w-0 truncate font-mono text-lg font-bold tracking-[0.15em] text-violet-100">{referralCode}</code><button onClick={shareCode} className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-violet-200/30 px-3 py-2 text-sm font-bold text-violet-100">{copied ? <Clipboard className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Copied" : "Copy"}</button></div></div> : <button disabled={createCode.isPending} onClick={() => createCode.mutate()} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-200 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50">{createCode.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusIcon />} Create referral code</button>}</article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><h2 className="text-xl font-black">People you referred</h2><p className="mt-1 text-sm text-slate-400">Only display-safe account names are shown.</p>{invitedUsers.length ? <div className="mt-5 divide-y divide-white/10">{invitedUsers.map(({ user, referralDate, bonusAwarded }) => <div key={user.id} className="flex items-center justify-between gap-4 py-3"><div><p className="font-semibold">{user.name || "Streama member"}</p><p className="mt-1 text-sm text-slate-400">{referralDate ? new Date(referralDate).toLocaleDateString() : "Referral recorded"}</p></div><p className="font-bold text-amber-100">+{bonusAwarded.toLocaleString()} pts</p></div>)}</div> : <p className="mt-6 text-sm text-slate-400">No completed referrals have been recorded yet.</p>}</article></section><section className="mt-7 rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><h2 className="text-xl font-black">Top referrers</h2><p className="mt-1 text-sm text-slate-400">Leaderboard totals are calculated from persisted referral records.</p>{topReferrers.length ? <ol className="mt-5 divide-y divide-white/10">{topReferrers.map((entry, index) => <li key={entry.user.id} className="flex items-center justify-between gap-4 py-3"><div className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-200/15 text-sm font-black text-violet-100">{index + 1}</span><p className="font-semibold">{entry.user.name || "Streama member"}</p></div><p className="text-sm text-slate-300">{entry.totalReferrals} referrals · <span className="font-bold text-amber-100">{entry.totalBonusEarned.toLocaleString()} pts</span></p></li>)}</ol> : <p className="mt-6 text-sm text-slate-400">No referral leaderboard entries are available yet.</p>}</section></main>;
}

function PlusIcon() {
  return <span aria-hidden="true" className="text-base leading-none">+</span>;
}
