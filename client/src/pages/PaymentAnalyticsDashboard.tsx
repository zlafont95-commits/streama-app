/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Payment analytics are aggregated from completed payment records and are intentionally
 * restricted to authenticated Streama administrators.
 */
import { useCallback } from "react";
import { BarChart3, CircleDollarSign, CreditCard, Loader2, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";
import { trpc } from "@/lib/trpc";

const formatCurrency = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
const formatPercent = (value: number) => `${value.toFixed(1)}%`;

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p><p className="mt-3 text-3xl font-black text-white">{value}</p><p className="mt-2 text-sm text-slate-300">{detail}</p></article>;
}

export default function PaymentAnalyticsDashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const options = { enabled: isAuthenticated && isAdmin, staleTime: 60_000 };
  const utils = trpc.useUtils();
  const refreshAnalytics = useCallback((update: unknown) => {
    if (typeof update !== "object" || update === null || !("type" in update) || update.type !== "analytics") return;
    void Promise.all([
      utils.paymentAnalytics.getRevenueOverview.invalidate(),
      utils.paymentAnalytics.getRevenueByProductType.invalidate(),
      utils.paymentAnalytics.getConversionMetrics.invalidate(),
      utils.paymentAnalytics.getDailyRevenueTrend.invalidate(),
      utils.paymentAnalytics.getPaymentMethodDistribution.invalidate(),
    ]);
  }, [utils]);
  useRealtimeSubscription({ channels: ["admin:analytics"], onUpdate: refreshAnalytics, enabled: isAuthenticated && isAdmin });
  const overview = trpc.paymentAnalytics.getRevenueOverview.useQuery({}, options);
  const productBreakdown = trpc.paymentAnalytics.getRevenueByProductType.useQuery({}, options);
  const conversion = trpc.paymentAnalytics.getConversionMetrics.useQuery({}, options);
  const dailyTrend = trpc.paymentAnalytics.getDailyRevenueTrend.useQuery({ days: 30 }, options);
  const methods = trpc.paymentAnalytics.getPaymentMethodDistribution.useQuery({}, options);

  if (authLoading) return <main className="flex min-h-[55vh] items-center justify-center text-slate-200"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Checking access…</main>;
  if (!isAdmin) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4 py-10"><section className="w-full rounded-2xl border border-amber-300/25 bg-amber-300/10 p-7 text-slate-100"><h1 className="flex items-center gap-2 text-2xl font-bold"><ShieldCheck className="h-6 w-6 text-amber-200" /> Administrator access required</h1><p className="mt-2 text-sm leading-6 text-slate-300">Payment analytics contain aggregated business information and are available only to Streama administrators.</p></section></main>;
  if (overview.isLoading || productBreakdown.isLoading || conversion.isLoading || dailyTrend.isLoading || methods.isLoading) return <main className="flex min-h-[55vh] items-center justify-center text-slate-200"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading payment analytics…</main>;
  if (overview.error || productBreakdown.error || conversion.error || dailyTrend.error || methods.error || !overview.data || !productBreakdown.data || !conversion.data || !dailyTrend.data || !methods.data) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4 py-10"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100"><h1 className="text-2xl font-bold">Analytics are temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">Refresh the page to retry. No payment records were changed.</p></section></main>;

  const maximumDailyRevenue = Math.max(...dailyTrend.data.map(item => item.revenue), 1);
  const productRows = Object.entries(productBreakdown.data).map(([productType, value]) => ({ productType: productType.replaceAll("_", " "), ...value }));

  return <main className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
    <header className="rounded-3xl border border-cyan-200/15 bg-gradient-to-r from-cyan-400/15 via-violet-400/10 to-transparent px-6 py-8 sm:px-9"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200"><BarChart3 className="h-4 w-4" /> Administrator dashboard</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Payment analytics</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">Live, aggregated payment records for the last 30 days. Revenue reflects completed records only; figures are not estimates, forecasts, or browser-provided values.</p></header>
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"><Metric label="Completed revenue" value={formatCurrency(overview.data.totalRevenue)} detail={`${overview.data.totalTransactions.toLocaleString()} completed transactions`} /><Metric label="Average order" value={formatCurrency(overview.data.averageOrderValue)} detail={`${overview.data.pendingCount.toLocaleString()} pending payments`} /><Metric label="Payment success" value={formatPercent(overview.data.successRate)} detail={`${overview.data.failedCount.toLocaleString()} failed payments`} /><Metric label="Active subscriptions" value={conversion.data.subscribedUsers.toLocaleString()} detail={`${formatPercent(conversion.data.subscriptionConversionRate)} of registered users`} /></section>
    <section className="grid gap-6 xl:grid-cols-[1.45fr_0.9fr]"><article className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6"><h2 className="text-lg font-bold">Completed revenue trend</h2><p className="mt-1 text-sm text-slate-300">Daily completed-payment totals during the active 30-day reporting window.</p><div className="mt-7 flex h-52 items-end gap-1.5" aria-label="Daily completed revenue bar chart">{dailyTrend.data.map(item => <div key={item.date} className="group relative flex min-w-0 flex-1 flex-col justify-end"><div className="min-h-[2px] rounded-t bg-gradient-to-t from-cyan-400 to-violet-300" style={{ height: `${(item.revenue / maximumDailyRevenue) * 100}%` }} title={`${item.date}: ${formatCurrency(item.revenue)}`} /><span className="sr-only">{item.date}: {formatCurrency(item.revenue)}</span></div>)}</div><div className="mt-3 flex justify-between text-xs text-slate-400"><span>{dailyTrend.data[0]?.date}</span><span>{dailyTrend.data.at(-1)?.date}</span></div></article>
    <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6"><h2 className="text-lg font-bold">Conversion health</h2><dl className="mt-5 space-y-4"><div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3"><dt className="flex items-center gap-2 text-sm text-slate-300"><Users className="h-4 w-4 text-cyan-200" /> Registered users</dt><dd className="font-bold">{conversion.data.totalUsers.toLocaleString()}</dd></div><div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3"><dt className="flex items-center gap-2 text-sm text-slate-300"><CreditCard className="h-4 w-4 text-cyan-200" /> Unique purchasing users</dt><dd className="font-bold">{conversion.data.purchasingUsers.toLocaleString()}</dd></div><div className="flex items-center justify-between gap-4"><dt className="text-sm text-slate-300">Purchase conversion</dt><dd className="font-bold text-emerald-200">{formatPercent(conversion.data.purchaseConversionRate)}</dd></div></dl></article></section>
    <section className="grid gap-6 lg:grid-cols-2"><article className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6"><h2 className="text-lg font-bold">Revenue by product</h2><div className="mt-5 space-y-3">{productRows.length ? productRows.map(row => <div key={row.productType} className="flex items-center justify-between gap-4 rounded-xl bg-slate-950/60 px-4 py-3"><div><p className="font-semibold capitalize">{row.productType}</p><p className="text-xs text-slate-400">{row.count.toLocaleString()} completed purchases</p></div><p className="font-bold text-cyan-100">{formatCurrency(row.revenue)}</p></div>) : <p className="rounded-xl bg-slate-950/60 px-4 py-5 text-sm text-slate-300">No completed payments were recorded in this reporting window.</p>}</div></article>
    <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6"><h2 className="text-lg font-bold">Payment methods</h2><div className="mt-5 space-y-3">{methods.data.length ? methods.data.map(method => <div key={method.method} className="flex items-center justify-between gap-4 rounded-xl bg-slate-950/60 px-4 py-3"><div><p className="font-semibold capitalize">{method.method}</p><p className="text-xs text-slate-400">{method.count.toLocaleString()} completed payments</p></div><p className="font-bold text-violet-100">{formatCurrency(method.revenue)}</p></div>) : <p className="rounded-xl bg-slate-950/60 px-4 py-5 text-sm text-slate-300">No completed payments were recorded in this reporting window.</p>}</div></article></section>
    <p className="flex gap-2 text-xs leading-5 text-slate-400"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-200" /> This administrative view is role-gated on the server. It displays aggregates rather than payment instruments or customer payment details.</p>
  </main>;
}
