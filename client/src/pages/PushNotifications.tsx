/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Browser push delivery is intentionally unavailable until Streama configures a
 * server-owned provider, persisted device subscriptions, and verified delivery
 * credentials. No browser-local preference or test-delivery state is used here.
 */

import { BellOff, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

export default function PushNotifications() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan-300">Notification delivery</p>
        <h1 className="text-3xl font-bold text-white sm:text-4xl">Push notifications are not configured</h1>
        <p className="max-w-2xl text-sm leading-6 text-white/70">Streama does not store browser-local push preferences or send browser-only test notifications. Push delivery will remain unavailable until a secure server-owned provider, persisted device subscriptions, and verified delivery credentials are configured.</p>
      </header>

      <section className="mt-7 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
        <div className="flex gap-3"><div className="mt-0.5 rounded-full bg-white/10 p-2 text-white/70"><BellOff className="h-5 w-5" /></div><div><h2 className="font-semibold text-white">No device subscription has been created</h2><p className="mt-1 text-sm leading-6 text-white/70">No consent is collected, no browser permission is requested, and no notification is sent from this page while the provider boundary is inactive.</p></div></div>
        <div className="mt-5 rounded-xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4 text-sm text-cyan-50"><div className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4 text-cyan-200" />Account notifications remain available</div><p className="mt-2 leading-6 text-cyan-50/75">View the persisted account notifications that Streama has already recorded. This does not enable device push delivery.</p><Link href="/notifications" className="mt-3 inline-block font-bold text-cyan-200 hover:text-cyan-100">Open Notification Center →</Link></div>
      </section>
    </main>
  );
}
