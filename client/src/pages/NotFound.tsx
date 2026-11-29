/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { Link } from "wouter";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[65vh] w-full max-w-3xl items-center px-4 py-12 sm:px-6">
      <section className="w-full rounded-2xl border border-white/10 bg-slate-950/80 p-8 text-center sm:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">404</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">This page is not available.</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-300">
          The address may be incorrect, or the feature may not be available in this Streama release.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-200 px-5 py-3 text-sm font-bold text-slate-950"
          >
            <Compass className="h-4 w-4" /> Return home
          </Link>
          <Link
            href="/discover"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-slate-100"
          >
            <ArrowLeft className="h-4 w-4" /> Browse public content
          </Link>
        </div>
      </section>
    </main>
  );
}
