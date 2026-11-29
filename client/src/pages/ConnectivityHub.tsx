/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { Link } from "wouter";
import { Cable, CheckCircle2, Library, Loader2, PlugZap } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function ConnectivityHub() {
  const integrations = trpc.externalIntegrations.getConnectedApps.useQuery();
  if (integrations.isLoading) return <main className="flex min-h-[420px] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-violet-200" /></main>;
  if (integrations.error) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Connectivity status unavailable</h1><p className="mt-3 text-slate-300">Your saved integration records could not be loaded. Please retry shortly.</p></main>;

  const apps = integrations.data
    ? [
        ...integrations.data.socialMedia,
        ...integrations.data.musicServices,
        ...integrations.data.communication,
        ...integrations.data.cloudStorage,
      ]
    : [];
  const active = apps.filter(app => app.isConnected);
  return <main className="mx-auto w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Cable className="h-4 w-4" /> Account connectivity</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your connected services</h1><p className="mt-3 text-sm leading-6 text-slate-300">This status is built only from integrations explicitly saved to your account. Streama does not claim a service is connected until a persisted connection record exists.</p></header><section className="mt-8 grid gap-4 sm:grid-cols-2"><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><CheckCircle2 className="h-6 w-6 text-emerald-200" /><p className="mt-4 text-3xl font-black">{active.length}</p><p className="mt-1 text-sm text-slate-400">Active service connections</p></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><Library className="h-6 w-6 text-violet-200" /><p className="mt-4 text-sm font-bold text-amber-100">Unavailable</p><p className="mt-1 text-sm text-slate-400">Cross-app catalog and playlist sync require verified provider connections.</p></article></section><section className="mt-7 rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-black">Integration inventory</h2><p className="mt-1 text-sm text-slate-400">Provider credentials and tokens are not displayed here.</p></div><Link href="/integrations" className="inline-flex items-center gap-2 rounded-xl border border-violet-200/30 px-4 py-2.5 text-sm font-bold text-violet-100"><PlugZap className="h-4 w-4" /> Manage services</Link></div>{apps.length ? <div className="mt-5 divide-y divide-white/10">{apps.map(app => <article key={app.id} className="flex items-center justify-between gap-4 py-4"><div><h3 className="font-semibold capitalize">{app.appName.replace(/_/g, " ")}</h3><p className={`mt-1 text-sm ${app.isConnected ? "text-emerald-200" : "text-slate-400"}`}>{app.isConnected ? "Connected" : "Disconnected"}{app.updatedAt ? ` · updated ${new Date(app.updatedAt).toLocaleDateString()}` : ""}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${app.isConnected ? "bg-emerald-200/10 text-emerald-100" : "bg-white/5 text-slate-400"}`}>{app.isConnected ? "Active" : "Inactive"}</span></article>)}</div> : <div className="mt-6 rounded-xl border border-dashed border-white/15 px-5 py-10 text-center"><Cable className="mx-auto h-9 w-9 text-slate-500" /><p className="mt-3 font-semibold">No services are connected</p><p className="mt-1 text-sm text-slate-400">Visit Integrations to review supported provider connection status.</p></div>}</section></main>;
}
