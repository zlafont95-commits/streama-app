/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { Link } from "wouter";
import { Link2, ShieldAlert } from "lucide-react";

export default function CrossApp() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <section className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 sm:p-9">
        <ShieldAlert className="h-8 w-8 text-amber-200" />
        <p className="mt-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Link2 className="h-4 w-4" /> Provider boundary</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Cross-app library is not available yet</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">Streama does not accept provider access tokens from browsers or claim a shared library without a verified provider connection. Cross-app catalog synchronization and cross-service playlist creation remain unavailable until authenticated provider integrations are configured server-side.</p>
        <Link href="/integrations" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-violet-200 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-violet-100">Review integration status</Link>
      </section>
    </main>
  );
}
