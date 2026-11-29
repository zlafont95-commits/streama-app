import { KeyRound, Link2Off, Loader2, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";

const categories = ["socialMedia", "musicServices", "communication", "cloudStorage"] as const;
type ConnectionCategory = (typeof categories)[number];
type DisplayConnection = {
  id: number;
  appName: string;
  isConnected: boolean;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};
type ConnectionGroups = Record<ConnectionCategory, DisplayConnection[]>;

const emptyGroups: ConnectionGroups = {
  socialMedia: [],
  musicServices: [],
  communication: [],
  cloudStorage: [],
};

export default function OAuthConnections() {
  const utils = trpc.useUtils();
  const connections = trpc.externalIntegrations.getConnectedApps.useQuery();
  const disconnect = trpc.externalIntegrations.disconnectApp.useMutation({
    onSuccess: async () => {
      await utils.externalIntegrations.getConnectedApps.invalidate();
      toast.success("Connection removed");
    },
    onError: error => toast.error(error.message || "Could not remove the connection"),
  });

  if (connections.isLoading) return <main className="flex min-h-[420px] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-violet-200" /></main>;
  if (connections.error) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Connections unavailable</h1><p className="mt-3 text-slate-300">Your connected-account status could not be loaded. Please retry shortly.</p></main>;

  const grouped: ConnectionGroups = connections.data && !Array.isArray(connections.data) ? connections.data : emptyGroups;
  const records = categories.flatMap(category => grouped[category]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><KeyRound className="h-4 w-4" /> OAuth connections</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Connected accounts</h1><p className="mt-3 text-sm leading-6 text-slate-300">This page lists only active, account-scoped provider connections. Access tokens, refresh tokens, and external account identifiers are never displayed.</p></header>
      <section className="mt-8 rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-black">Active connections</h2><p className="mt-1 text-sm text-slate-400">{records.length} active {records.length === 1 ? "connection" : "connections"}</p></div><Link href="/integrations" className="inline-flex rounded-xl border border-violet-200/30 px-4 py-2.5 text-sm font-bold text-violet-100">Manage integrations</Link></div>
        {records.length ? <div className="mt-5 divide-y divide-white/10">{records.map(connection => <article key={connection.id} className="flex flex-wrap items-center justify-between gap-4 py-4"><div><h3 className="font-semibold capitalize">{connection.appName.replace(/_/g, " ")}</h3><p className="mt-1 flex items-center gap-1.5 text-sm text-emerald-200"><ShieldCheck className="h-4 w-4" /> Connected{connection.expiresAt ? ` · expires ${new Date(connection.expiresAt).toLocaleDateString()}` : ""}</p></div><button type="button" onClick={() => disconnect.mutate({ appName: connection.appName })} disabled={disconnect.isPending} className="inline-flex items-center gap-2 rounded-xl border border-red-300/30 px-3 py-2 text-sm font-bold text-red-100 disabled:opacity-50"><Link2Off className="h-4 w-4" /> Disconnect</button></article>)}</div> : <div className="mt-6 rounded-xl border border-dashed border-white/15 px-5 py-10 text-center"><KeyRound className="mx-auto h-9 w-9 text-slate-500" /><p className="mt-3 font-semibold">No active account connections</p><p className="mt-1 text-sm text-slate-400">Use Integrations to connect a provider supported by your account.</p></div>}
      </section>
    </main>
  );
}
