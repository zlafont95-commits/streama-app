import { usePet } from '../context/PetContext';
/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama), a proprietary music streaming
 * platform. Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License and usage terms:
 * - Use is limited to an authorized Streama build, deployment, validation, or
 *   internal review workflow.
 * - No copying, redistribution, sublicensing, resale, or derivative use is
 *   permitted without prior written permission from Zachary Lafontaine.
 * - This source does not authorize external provider, payment, NFT, wallet,
 *   marketplace, deployment, or gameplay-outcome activation beyond its own
 *   explicitly fail-closed contracts.
 *
 * Licensing inquiries: zlafont95@gmail.com
 */
import React from "react";
import { ArrowUpRight, Compass, Heart, History, Layers, Upload, UsersRound } from "lucide-react";
import { Link } from "wouter";
/** Navigation, not recommendations: every action opens an existing feature and preserves its own gates. */
export default function HomeFeatureLaunchpad() {
  return (
    <div className="streama-home-launchpad mb-10 space-y-6">
      <section className="streama-home-launchpad-section" data-home-tone="cyan" aria-labelledby="home-start-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="streama-home-eyebrow text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">Find your flow</p>
            <h2 id="home-start-heading" className="mt-1 text-xl font-black tracking-tight sm:text-2xl">A good place to start</h2>
          </div>
          <p className="max-w-sm text-sm text-slate-300">Choose a direction. Make it your own.</p>
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          <article className="glass-card streama-home-feature-card relative overflow-hidden rounded-2xl p-5 sm:p-6" data-home-tone="cyan">
            <div className="mb-5 flex items-center justify-between">
              <span className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-200">Listen</span>
              <Compass aria-hidden="true" className="h-6 w-6 text-cyan-300" />
            </div>
            <h3 className="text-lg font-bold tracking-tight">Find your next listen</h3>
            <p className="mt-2 min-h-16 text-sm leading-6 text-slate-300">Explore published music and videos, then collect the things you love in your own playlists.</p>
            <Link href="/discover" className="streama-feature-action streama-home-feature-link mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm font-bold text-cyan-200 transition hover:bg-cyan-300/20">Explore the catalog <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
          </article>
          <article className="glass-card streama-home-feature-card relative overflow-hidden rounded-2xl p-5 sm:p-6" data-home-tone="violet">
            <div className="mb-5 flex items-center justify-between">
              <span className="rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1 text-xs font-bold text-violet-200">Together</span>
              <UsersRound aria-hidden="true" className="h-6 w-6 text-violet-300" />
            </div>
            <h3 className="text-lg font-bold tracking-tight">Make it a shared moment</h3>
            <p className="mt-2 min-h-16 text-sm leading-6 text-slate-300">Open a watch party or a shared music queue. Check availability and sharing controls before inviting anyone.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/pet-marketplace" className="streama-feature-action streama-home-feature-link inline-flex min-h-11 items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-3 py-2 text-sm font-bold text-cyan-200 transition hover:bg-cyan-500/25">🐾 AI Pet & Armory</Link>
        <Link href="/pet-arena" className="streama-feature-action streama-home-feature-link inline-flex min-h-11 items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-2 text-sm font-bold text-amber-200 transition hover:bg-amber-500/25">🃏 MemeCards & Arena</Link>
        <Link href="/watch-party"  className="streama-feature-action streama-home-feature-link inline-flex min-h-11 items-center gap-2 rounded-xl border border-violet-300/20 bg-violet-300/10 px-3 py-2 text-sm font-bold text-violet-200 transition hover:bg-violet-300/20">Watch parties <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
              <Link href="/music-queue" className="streama-feature-action streama-home-feature-link inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm font-bold text-violet-200 transition hover:bg-violet-300/10">Shared queue <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
            </div>
          </article>
          <article className="glass-card streama-home-feature-card relative overflow-hidden rounded-2xl p-5 sm:p-6" data-home-tone="amber">
            <div className="mb-5 flex items-center justify-between">
              <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-200">Create</span>
              <Upload aria-hidden="true" className="h-6 w-6 text-amber-300" />
            </div>
            <h3 className="text-lg font-bold tracking-tight">Give your work a home</h3>
            <p className="mt-2 min-h-16 text-sm leading-6 text-slate-300">Submit music or video you have the rights to share. Submissions stay private until approved for publication.</p>
            <Link href="/creator-catalog" className="streama-feature-action streama-home-feature-link mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/10 px-4 py-2 text-sm font-bold text-amber-200 transition hover:bg-amber-300/20">Creator submissions <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
          </article>
        </div>
      </section>
      <section aria-labelledby="home-library-heading" className="glass-card streama-home-library-bar flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 id="home-library-heading" className="font-bold">Your listening space</h2>
          <p className="mt-1 text-sm text-slate-300">A shortcut back to your saved collections and recorded history.</p>
        </div>
        <nav aria-label="Your library shortcuts" className="flex flex-wrap gap-2">
          <Link href="/playlists" className="streama-feature-action streama-home-library-link inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-white/5"><Layers aria-hidden="true" className="h-4 w-4" />Playlists</Link>
          <Link href="/liked-songs" className="streama-feature-action streama-home-library-link inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-white/5"><Heart aria-hidden="true" className="h-4 w-4" />Liked songs</Link>
          <Link href="/listening-history" className="streama-feature-action streama-home-library-link inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-white/5"><History aria-hidden="true" className="h-4 w-4" />History</Link>
        </nav>
      </section>
    </div>
  );
}
