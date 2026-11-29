/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { Link } from "wouter";
import { Link2, ShieldCheck } from "lucide-react";

export default function ExpandedSocialApps() {
  return (
    <main className="mx-auto min-h-[65vh] w-full max-w-4xl px-4 py-10 text-slate-100 sm:px-6 lg:py-14">
      <section className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 sm:p-10">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Link2 className="h-4 w-4" /> Social integrations</p>
        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Social app integrations are unavailable</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-300">Streama does not display simulated social-app content, create browser-only likes or playback, or claim third-party connections before an approved provider integration, account authorization, and durable server-side synchronization are active.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/integrations" className="rounded-xl bg-violet-200 px-4 py-2.5 text-sm font-bold text-slate-950">Review saved integrations</Link>
          <Link href="/social-hub" className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-bold text-slate-100">Return to Social Hub</Link>
        </div>
        <p className="mt-7 flex gap-2 text-sm leading-6 text-slate-400"><ShieldCheck className="h-5 w-5 shrink-0 text-emerald-200" /> Third-party tokens are never displayed in this page.</p>
      </section>
    </main>
  );
}
