import {
  ArrowRight,
  FileUp,
  ListMusic,
  PlugZap,
  ShieldCheck,
} from "lucide-react";
import { Link } from "wouter";

const providerUnavailableCopy =
  "Streama does not fabricate a source playlist, matching results, or import progress. No provider import has been configured for this account.";

export default function PlaylistImport() {
  return (
    <main
      aria-labelledby="playlist-import-heading"
      className="streama-page-shell mx-auto min-h-[65vh] w-full max-w-6xl px-4 py-5 text-slate-100 sm:px-6 lg:py-8"
    >
      <header className="glass-surface relative overflow-hidden rounded-3xl border border-cyan-300/15 px-5 py-7 sm:px-7 sm:py-9">
        <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-cyan-200">
              <FileUp aria-hidden="true" className="h-4 w-4" /> Playlist import
            </p>
            <h1
              id="playlist-import-heading"
              className="mt-3 text-3xl font-black tracking-tight sm:text-4xl"
            >
              Import a playlist when a provider is connected
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">
              {providerUnavailableCopy}
            </p>
          </div>
          <p className="glass-surface inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-cyan-100">
            <PlugZap aria-hidden="true" className="h-4 w-4 text-cyan-200" />{" "}
            Provider import unavailable
          </p>
        </div>
      </header>

      <section
        aria-label="Available playlist options"
        className="mt-6 grid gap-4 md:grid-cols-2"
      >
        <article className="glass-surface flex h-full flex-col rounded-3xl border border-white/10 p-5 sm:p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-200/15 bg-cyan-200/[0.08] text-cyan-200">
            <PlugZap aria-hidden="true" className="h-6 w-6" />
          </div>
          <h2 className="mt-5 text-xl font-black text-slate-100">
            Connect a supported provider
          </h2>
          <p className="mt-2 flex-1 text-sm leading-6 text-slate-300">
            Review connected-app status before requesting access to an external
            music service. Connection availability depends on provider
            credentials and your consent.
          </p>
          <Link
            href="/oauth-connections"
            className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-200/20 bg-cyan-200/[0.06] px-4 py-2 text-sm font-bold text-cyan-100 transition hover:border-cyan-200/40 hover:bg-cyan-200/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:w-fit"
          >
            Manage connected apps{" "}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </article>

        <article className="glass-surface flex h-full flex-col rounded-3xl border border-white/10 p-5 sm:p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-200/15 bg-violet-200/[0.08] text-violet-200">
            <ListMusic aria-hidden="true" className="h-6 w-6" />
          </div>
          <h2 className="mt-5 text-xl font-black text-slate-100">
            Create playlists in Streama
          </h2>
          <p className="mt-2 flex-1 text-sm leading-6 text-slate-300">
            Create and manage Streama playlists without granting access to an
            external account.
          </p>
          <Link
            href="/playlists"
            className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-violet-200/20 bg-violet-200/[0.06] px-4 py-2 text-sm font-bold text-violet-100 transition hover:border-violet-200/40 hover:bg-violet-200/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:w-fit"
          >
            Open playlists <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </article>
      </section>

      <aside
        aria-labelledby="playlist-import-privacy-heading"
        className="glass-surface mt-5 rounded-3xl border border-emerald-200/15 p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/15 bg-emerald-200/[0.07] text-emerald-200">
            <ShieldCheck aria-hidden="true" className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="playlist-import-privacy-heading"
              className="font-bold text-emerald-100"
            >
              External data stays untouched
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              External playlist data is never copied into Streama until a
              provider connection and a user-requested import flow are both
              available.
            </p>
          </div>
        </div>
      </aside>
    </main>
  );
}
