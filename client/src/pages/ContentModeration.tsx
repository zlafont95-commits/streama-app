/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 * This page exposes only persisted pending reports to authorized administrators.
 */
import { Flag, Loader2, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";

const persistedName = (name: string | null | undefined) => name?.trim() || "Name unavailable";

export default function ContentModeration() {
  const health = trpc.adminAnalytics.getPlatformHealth.useQuery();
  const reports = trpc.safety.listPendingReports.useQuery();

  return <main className="mx-auto max-w-4xl px-5 py-12 text-slate-100"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-emerald-200"><ShieldCheck className="h-4 w-4" />Administrator</p><h1 className="mt-3 text-3xl font-black">Content moderation</h1><p className="mt-4 leading-7 text-slate-300">This review queue contains only persisted pending user reports. Streama does not invent decisions, enforcement actions, or review timelines; retain an accountable moderation workflow before resolving a report.</p><section className="mt-8 rounded-2xl border border-white/10 bg-slate-950/80 p-5"><div className="flex items-center gap-2"><Flag className="h-5 w-5 text-rose-200" /><h2 className="text-lg font-black">Pending user reports</h2></div>{reports.isLoading ? <div className="flex min-h-32 items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-rose-200" /></div> : reports.isError ? <p className="mt-4 text-sm text-rose-200">The persisted report queue is unavailable. No moderation result has been recorded.</p> : reports.data?.length ? <div className="mt-4 space-y-3">{reports.data.map(report => <article key={report.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold">{persistedName(report.reportedName)}</p><p className="mt-1 text-sm text-slate-300">Reason: {report.reason}</p>{report.details ? <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">{report.details}</p> : <p className="mt-2 text-sm text-slate-500">No additional report details were provided.</p>}</div><div className="text-right text-xs text-slate-400"><p className="rounded-full bg-amber-200/10 px-2.5 py-1 font-bold text-amber-100">{report.status}</p><p className="mt-2">{report.createdAt.toLocaleString()}</p></div></div></article>)}</div> : <div className="mt-5 min-h-28 text-sm text-slate-400">No pending reports are stored in the current deployment.</div>}</section><div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/80 p-5 text-sm text-slate-400">Database metrics: {health.data?.health.databaseMetricsAvailable ? "available" : "loading"}. Operational uptime monitoring is not configured; this view intentionally provides no fabricated moderation decision controls.</div></main>;
}
