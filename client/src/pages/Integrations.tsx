/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * This page renders only server-approved connection metadata. Tokens and other
 * provider secrets never leave the protected integration service.
 */
import { Link } from "wouter";
import { Cloud, Link2, Loader2, MessageCircle, Music2, PlugZap, Unplug } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const categoryPresentation = {
  socialMedia: { label: "Social media", icon: Link2, description: "Share and publish through connected social profiles." },
  musicServices: { label: "Music services", icon: Music2, description: "Bring your listening services into Streama." },
  communication: { label: "Communication", icon: MessageCircle, description: "Connect messaging platforms for social features." },
  cloudStorage: { label: "Cloud storage", icon: Cloud, description: "Manage approved storage connections." },
} as const;

type CategoryKey = keyof typeof categoryPresentation;
type IntegrationRecord = { id: number; appName: string };
type IntegrationGroups = Record<CategoryKey, IntegrationRecord[]>;

const emptyGroups: IntegrationGroups = {
  socialMedia: [],
  musicServices: [],
  communication: [],
  cloudStorage: [],
};

const prettyName = (appName: string) => appName.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());

export default function Integrations() {
  const utils = trpc.useUtils();
  const connected = trpc.externalIntegrations.getConnectedApps.useQuery(undefined, { staleTime: 15_000 });
  const stats = trpc.externalIntegrations.getIntegrationStats.useQuery(undefined, { staleTime: 15_000 });
  const disconnect = trpc.externalIntegrations.disconnectApp.useMutation({
    onSuccess: async result => {
      toast.success(result.message);
      await Promise.all([
        utils.externalIntegrations.getConnectedApps.invalidate(),
        utils.externalIntegrations.getIntegrationStats.invalidate(),
      ]);
    },
    onError: error => toast.error(error.message || "The integration could not be disconnected."),
  });

  if (connected.isLoading || stats.isLoading) {
    return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-200"><Loader2 className="h-5 w-5 animate-spin text-sky-200" /> Loading your connected services…</main>;
  }

  if (connected.error || stats.error) {
    return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100"><h1 className="text-2xl font-bold">Integrations are temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">Refresh to retrieve your authenticated connection inventory.</p></section></main>;
  }

  const activeConnections = stats.data?.activeConnections ?? 0;
  const groups = (connected.data ?? emptyGroups) as IntegrationGroups;
  const categoryCounts = (stats.data?.categories ?? {}) as Record<string, number>;
  const categoriesInUse = Object.values(categoryCounts).filter((count: number) => count > 0).length;

  return <main className="mx-auto min-h-[70vh] w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="flex flex-wrap items-start justify-between gap-5"><div><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-sky-200"><PlugZap className="h-4 w-4" /> Connected services</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Integrations</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Review the services currently authorized for your Streama account. Access tokens are never shown here.</p></div><Link href="/platform-connections" className="rounded-xl bg-sky-200 px-4 py-2.5 text-sm font-bold text-slate-950">Manage connections</Link></header><section className="mt-7 grid gap-4 sm:grid-cols-3"><article className="rounded-2xl border border-sky-200/20 bg-sky-300/10 p-5"><p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-100">Active connections</p><p className="mt-2 text-3xl font-black">{activeConnections}</p></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><p className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-300">Connection records</p><p className="mt-2 text-3xl font-black">{stats.data?.totalConnections ?? 0}</p></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><p className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-300">Categories in use</p><p className="mt-2 text-3xl font-black">{categoriesInUse}</p></article></section><section className="mt-5 grid gap-5 lg:grid-cols-2">{(Object.keys(categoryPresentation) as CategoryKey[]).map(category => { const presentation = categoryPresentation[category]; const Icon = presentation.icon; const apps = groups[category]; return <article key={category} className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80"><header className="flex items-start gap-3 border-b border-white/10 px-5 py-4"><div className="rounded-xl bg-sky-200/10 p-2 text-sky-100"><Icon className="h-5 w-5" /></div><div><h2 className="font-bold">{presentation.label}</h2><p className="mt-1 text-sm leading-5 text-slate-400">{presentation.description}</p></div></header>{apps.length ? <div className="divide-y divide-white/5">{apps.map((app: IntegrationRecord) => <div key={app.id} className="flex items-center gap-3 px-5 py-4"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.07] text-sm font-black text-sky-100">{prettyName(app.appName).slice(0, 1)}</div><div className="min-w-0 flex-1"><h3 className="truncate font-semibold">{prettyName(app.appName)}</h3><p className="mt-1 text-xs text-emerald-200">Connected</p></div><button onClick={() => disconnect.mutate({ appName: app.appName })} disabled={disconnect.isPending} className="inline-flex items-center gap-1 rounded-lg border border-rose-200/25 px-3 py-1.5 text-sm font-bold text-rose-100 hover:bg-rose-200/10 disabled:opacity-50"><Unplug className="h-3.5 w-3.5" /> Disconnect</button></div>)}</div> : <div className="px-5 py-8 text-sm leading-6 text-slate-400">No active {presentation.label.toLowerCase()} connections. Use connection management to add one.</div>}</article>; })}</section></main>;
}
