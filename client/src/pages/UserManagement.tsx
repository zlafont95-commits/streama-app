import { Loader2, ShieldCheck, UsersRound } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function UserManagement() {
  const inventory = trpc.adminAnalytics.listUsers.useQuery({ limit: 25 });

  if (inventory.isLoading) {
    return <main className="flex min-h-[420px] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-cyan-200" /></main>;
  }

  if (inventory.error) {
    return <main className="mx-auto max-w-4xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">User management unavailable</h1><p className="mt-3 text-slate-300">This administrator-only inventory could not be loaded.</p></main>;
  }

  const users = inventory.data?.users ?? [];
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="max-w-3xl">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200"><ShieldCheck className="h-4 w-4" /> Administrator</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">User management</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">Recent Streama accounts are shown with only the information required for platform administration. Email addresses, tokens, and private activity are not included.</p>
      </header>
      <section className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4"><UsersRound className="h-5 w-5 text-cyan-200" /><h2 className="font-bold">Recent accounts</h2><span className="ml-auto text-sm text-slate-400">{users.length} shown</span></div>
        {users.length ? <div className="divide-y divide-white/10">{users.map(user => <article key={user.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4"><div className="min-w-0 flex-1"><h3 className="truncate font-semibold">{user.name || "Unnamed member"}</h3><p className="mt-1 text-xs text-slate-500">Joined {new Date(user.createdAt).toLocaleDateString()}</p></div><span className="rounded-full bg-cyan-200/10 px-2.5 py-1 text-xs font-bold capitalize text-cyan-100">{user.role}</span><p className="text-xs text-slate-500">Last sign-in {new Date(user.lastSignedIn).toLocaleDateString()}</p></article>)}</div> : <div className="px-5 py-12 text-center text-sm text-slate-400">No account records are available yet.</div>}
      </section>
    </main>
  );
}
