/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License activation is unavailable until Streama has a persisted, server-side
 * licensing system. This page never accepts or stores license credentials.
 */

import { KeyRound, ShieldAlert } from "lucide-react";

export default function LicenseManagement() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 text-slate-100 sm:p-8">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-amber-300/25 bg-slate-950/60 p-6 shadow-xl sm:p-8">
          <div className="flex items-start gap-4">
            <span className="rounded-xl bg-amber-300/15 p-3 text-amber-200"><ShieldAlert className="h-6 w-6" /></span>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-200">Licensing boundary</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight">License Management is unavailable</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Streama does not yet have a persisted server-side licensing system with secure key validation, activation records, and device management. For your security, this page does not accept, validate, display, or store license keys.</p>
            </div>
          </div>

          <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.04] p-5">
            <div className="flex items-center gap-3"><KeyRound className="h-5 w-5 text-amber-200" /><h2 className="font-bold">What must be in place first</h2></div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-300">
              <li>Server-owned license records and encrypted credential handling.</li>
              <li>Auditable activation and device-management procedures.</li>
              <li>Provider-approved validation workflows deployed outside the browser.</li>
            </ul>
          </div>

          <p className="mt-6 text-sm text-slate-400">For licensing inquiries, contact <a className="font-medium text-blue-300 hover:text-blue-200" href="mailto:zlafont95@gmail.com">zlafont95@gmail.com</a>.</p>
        </div>
      </div>
    </main>
  );
}
