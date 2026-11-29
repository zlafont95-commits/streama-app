/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Subscription state and cancellation remain server-owned. This page reads the
 * authenticated account record and never changes membership locally.
 */
import { CalendarDays, CheckCircle2, CircleDollarSign, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

const tierLabels: Record<string, string> = {
  free: "Streama Free",
  premium_monthly: "Streama Premium Monthly",
  premium_yearly: "Streama Premium Yearly",
  student: "Streama Student",
  family: "Streama Family",
};

const statusCopy: Record<string, { label: string; description: string; tone: string }> = {
  active: { label: "Active", description: "Your membership is active and its benefits are available.", tone: "bg-emerald-300/15 text-emerald-100" },
  cancelled: { label: "Cancellation scheduled", description: "Your membership will remain available until the current billing period ends.", tone: "bg-amber-300/15 text-amber-100" },
  past_due: { label: "Payment needed", description: "Your membership needs a payment update to remain active.", tone: "bg-rose-300/15 text-rose-100" },
  inactive: { label: "Inactive", description: "Choose a plan whenever you are ready to unlock membership benefits.", tone: "bg-white/10 text-slate-200" },
};

function formatDate(value: Date | string | null | undefined) {
  if (!value) return "Not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not set" : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default function SubscriptionManager() {
  const utils = trpc.useUtils();
  const [confirmingCancellation, setConfirmingCancellation] = useState(false);
  const refreshStatus = useCallback((update: unknown) => {
    if (!update || typeof update !== "object" || !("type" in update) || update.type !== "payment") return;
    void utils.subscription.getStatus.invalidate();
    void utils.stripe.getSubscriptionStatus.invalidate();
  }, [utils]);
  useRealtimeSubscription({ channels: [], onUpdate: refreshStatus });
  const statusQuery = trpc.subscription.getStatus.useQuery(undefined, { staleTime: 30_000 });
  const cancelSubscription = trpc.subscription.cancelProviderSubscription.useMutation({
    onSuccess: result => {
      setConfirmingCancellation(false);
      toast.success(`Your ${result.provider === "paypal" ? "PayPal" : "Stripe"} subscription cancellation was sent to the provider.`);
      void utils.subscription.getStatus.invalidate();
      void utils.stripe.getSubscriptionStatus.invalidate();
    },
    onError: error => toast.error(error.message || "We could not cancel the Stripe subscription."),
  });

  if (statusQuery.isLoading) {
    return <main className="flex min-h-[55vh] items-center justify-center text-slate-200"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading your membership…</main>;
  }

  if (statusQuery.error || !statusQuery.data) {
    return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4 py-10"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100"><h1 className="text-2xl font-bold">We could not load your membership.</h1><p className="mt-2 text-sm text-slate-300">Refresh the page to retry. Your billing status has not been changed.</p></section></main>;
  }

  const membership = statusQuery.data;
  const status = statusCopy[membership.status ?? "inactive"] ?? statusCopy.inactive;
  const isActive = membership.status === "active";
  const isFree = !membership.tier || membership.tier === "free";
  const providerLabel = membership.provider === "paypal" ? "PayPal" : membership.provider === "stripe" ? "Stripe" : null;

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <section className="overflow-hidden rounded-3xl border border-violet-200/15 bg-slate-950 text-slate-100 shadow-2xl shadow-violet-950/20">
        <header className="border-b border-white/10 bg-gradient-to-r from-violet-400/15 via-cyan-400/10 to-transparent px-6 py-8 sm:px-9">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Sparkles className="h-4 w-4" /> Membership</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Manage your Streama subscription.</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">Your plan and benefit status are read from your authenticated Streama account. Billing changes are confirmed by the payment provider before they take effect.</p>
        </header>

        <div className="grid gap-7 px-6 py-7 lg:grid-cols-[1.15fr_0.85fr] sm:px-9">
          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-violet-200">Current plan</p>
            <div className="mt-4 flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-2xl font-black">{tierLabels[membership.tier ?? "free"] ?? "Streama membership"}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">{status.description}</p></div><span className={`rounded-full px-3 py-1.5 text-sm font-semibold ${status.tone}`}>{status.label}</span></div>
            <dl className="mt-7 grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2"><div><dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400"><CalendarDays className="h-4 w-4" /> Membership date</dt><dd className="mt-2 text-base font-semibold">{formatDate(membership.expiresAt)}</dd></div><div><dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400"><CircleDollarSign className="h-4 w-4" /> Streama Points</dt><dd className="mt-2 text-base font-semibold">{(membership.points ?? 0).toLocaleString()}</dd></div></dl>
            <div className="mt-8 flex flex-wrap gap-3"><a href="/pricing" className="rounded-xl bg-violet-300 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-violet-200">{isFree ? "Explore membership plans" : "Change or upgrade plan"}</a><a href="/payment-history" className="rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10">View payment history</a></div>
          </section>

          <aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <h2 className="text-lg font-bold">Billing controls</h2>
            {isActive && providerLabel ? <><p className="mt-2 text-sm leading-6 text-slate-300">This membership is linked to {providerLabel}. Cancellation is sent to that provider and only takes effect after its confirmation.</p>{!confirmingCancellation ? <button type="button" onClick={() => setConfirmingCancellation(true)} className="mt-5 rounded-xl border border-rose-300/40 px-4 py-3 text-sm font-semibold text-rose-100 transition hover:bg-rose-300/10">Cancel {providerLabel} subscription</button> : <div className="mt-5 rounded-xl border border-rose-300/30 bg-rose-300/10 p-4"><p className="text-sm font-semibold text-rose-50">Send a cancellation request to {providerLabel}?</p><p className="mt-2 text-xs leading-5 text-rose-100/80">Your membership benefits remain subject to the provider’s confirmed billing period.</p><div className="mt-4 flex gap-2"><button type="button" onClick={() => cancelSubscription.mutate()} disabled={cancelSubscription.isPending} className="inline-flex items-center gap-2 rounded-lg bg-rose-200 px-3 py-2 text-sm font-bold text-slate-950 disabled:opacity-60">{cancelSubscription.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Confirm cancellation</button><button type="button" onClick={() => setConfirmingCancellation(false)} disabled={cancelSubscription.isPending} className="rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold">Keep my plan</button></div></div>}</> : <p className="mt-2 text-sm leading-6 text-slate-300">There is no active provider subscription that can be cancelled from this page. For a new plan or alternate payment method, use the plan selector.</p>}
            <div className="mt-6 border-t border-white/10 pt-5 text-xs leading-5 text-slate-300"><p className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-200" /> Cancellation is sent to the recorded payment provider server-side; this page cannot change membership by itself.</p><p className="mt-3 flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" /> Your current benefits remain subject to the confirmed provider billing period.</p></div>
          </aside>
        </div>
      </section>
    </main>
  );
}
