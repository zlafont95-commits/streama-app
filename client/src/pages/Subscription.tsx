/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { CreditCard, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

function readableTier(tier: string | null | undefined) {
  if (!tier) return "Free";
  return tier.replace(/[_-]/g, " ").replace(/\b\w/g, letter => letter.toUpperCase());
}

export default function Subscription() {
  const utils = trpc.useUtils();
  const refreshStatus = useCallback((update: unknown) => {
    if (!update || typeof update !== "object" || !("type" in update) || update.type !== "payment") return;
    void utils.subscription.getStatus.invalidate();
  }, [utils]);
  useRealtimeSubscription({ channels: [], onUpdate: refreshStatus });
  const status = trpc.subscription.getStatus.useQuery();

  if (status.isLoading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-200"><Loader2 className="h-5 w-5 animate-spin text-amber-200" /> Loading membership details…</main>;
  if (status.error) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100"><h1 className="text-2xl font-bold">Subscription details are temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">Refresh to retrieve the authenticated membership record.</p></section></main>;

  const membership = status.data;
  const isActive = membership?.status === "active";
  return <main className="mx-auto min-h-[70vh] w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-amber-200"><Sparkles className="h-4 w-4" /> Account membership</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Subscription</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Your plan and points are read directly from your authenticated account. Billing changes are handled through the protected subscription management flow.</p></header><section className="mt-7 grid gap-5 md:grid-cols-2"><article className="rounded-2xl border border-amber-200/20 bg-gradient-to-br from-amber-200/15 to-slate-950 p-6"><ShieldCheck className="h-7 w-7 text-amber-100" /><p className="mt-5 text-sm font-semibold uppercase tracking-[0.13em] text-amber-100">Current plan</p><h2 className="mt-2 text-3xl font-black">{readableTier(membership?.tier)}</h2><p className="mt-3 text-sm text-slate-300">Status: <span className="font-bold capitalize">{membership?.status || "inactive"}</span></p>{membership?.expiresAt ? <p className="mt-1 text-sm text-slate-400">Renews or expires: {new Date(membership.expiresAt).toLocaleDateString()}</p> : <p className="mt-1 text-sm text-slate-400">No renewal date is currently recorded.</p>}</article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><CreditCard className="h-7 w-7 text-cyan-200" /><p className="mt-5 text-sm font-semibold uppercase tracking-[0.13em] text-cyan-200">Available points</p><h2 className="mt-2 text-3xl font-black">{membership?.points ?? 0}</h2><p className="mt-3 text-sm leading-6 text-slate-400">Points and subscriptions remain separate account balances. Only confirmed server-side payment or redemption workflows may change them.</p></article></section><section className="mt-5 rounded-2xl border border-white/10 bg-slate-950/80 p-6"><h2 className="text-xl font-bold">Manage membership</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{isActive ? "Review your active plan or use verified cancellation controls in membership management." : "Explore plans and start a verified checkout only when you are ready."}</p><div className="mt-5 flex flex-wrap gap-3"><Link href="/subscription" className="rounded-xl bg-amber-200 px-4 py-2.5 text-sm font-bold text-slate-950">Open membership management</Link><Link href="/pricing" className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-bold text-slate-100">View plans</Link></div></section></main>;
}
