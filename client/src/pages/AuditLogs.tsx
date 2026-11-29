/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 * Historical administrative events remain unavailable until a retained provider is configured.
 */
import { Loader2, ShieldAlert } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function AuditLogs() {
  const health = trpc.adminAnalytics.getPlatformHealth.useQuery();
  if (health.isLoading) return <main className="mx-auto flex min-h-[55vh] max-w-3xl items-center justify-center gap-3 px-5 py-12 text-slate-300" aria-busy="true"><Loader2 className="h-5 w-5 animate-spin text-amber-200" />Loading administrator audit access…</main>;
  if (health.error) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Audit access unavailable</h1><p className="mt-3 text-slate-300">Administrator access is required.</p></main>;
  return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-amber-200"><ShieldAlert className="h-4 w-4" />Administrator</p><h1 className="mt-3 text-3xl font-black">Audit logs</h1><p className="mt-4 leading-7 text-slate-300">A persistent administrative audit-log source is not configured for this deployment. Streama intentionally does not reconstruct or invent audit events from account, payment, or activity data.</p><div className="mt-8 rounded-2xl border border-white/10 bg-slate-950/80 p-5 text-sm text-slate-400">Database metrics: {health.data?.health.databaseMetricsAvailable ? "available" : "unavailable"}. Operational uptime monitoring is not configured; connect a retained audit-event provider before exposing historical administrative events.</div></main>;
}
