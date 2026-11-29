import { Link } from "wouter";
import { FileUp, ListMusic, PlugZap, ShieldCheck } from "lucide-react";

export default function PlaylistImport() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200"><FileUp className="h-4 w-4" /> Playlist import</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Import a playlist when a provider is connected</h1><p className="mt-3 text-sm leading-6 text-slate-300">Streama does not fabricate a source playlist, matching results, or import progress. No provider import has been configured for this account.</p></header>
      <section className="mt-8 grid gap-5 md:grid-cols-2"><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><PlugZap className="h-7 w-7 text-cyan-200" /><h2 className="mt-4 text-xl font-black">Connect a supported provider</h2><p className="mt-2 text-sm leading-6 text-slate-400">Review connected-app status before requesting access to an external music service. Connection availability depends on provider credentials and your consent.</p><Link href="/oauth-connections" className="mt-6 inline-flex text-sm font-bold text-cyan-200 hover:text-cyan-100">Manage connected apps →</Link></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><ListMusic className="h-7 w-7 text-violet-200" /><h2 className="mt-4 text-xl font-black">Create playlists in Streama</h2><p className="mt-2 text-sm leading-6 text-slate-400">You can create and manage Streama playlists without granting access to an external account.</p><Link href="/playlists" className="mt-6 inline-flex text-sm font-bold text-cyan-200 hover:text-cyan-100">Open playlists →</Link></article></section>
      <aside className="mt-6 flex gap-3 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-5 text-sm leading-6 text-slate-400"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" />External playlist data is never copied into Streama until a provider connection and a user-requested import flow are both available.</aside>
    </main>
  );
}
