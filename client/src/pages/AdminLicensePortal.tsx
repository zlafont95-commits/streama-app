/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { LockKeyhole } from "lucide-react";

export default function AdminLicensePortal() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 text-slate-100 sm:p-10">
      <section className="mx-auto max-w-3xl border border-slate-700/80 bg-slate-900/70 p-8">
        <LockKeyhole className="mb-5 h-8 w-8 text-amber-300" aria-hidden="true" />
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-200">Owner licensing boundary</p>
        <h1 className="mt-3 text-3xl font-semibold">License provisioning is unavailable</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-300">
          Streama does not issue, activate, validate, revoke, display, or report licenses until an approved provider-backed licensing system connects verified payment linkage, ownership checks, and durable device policy.
        </p>
        <p className="mt-5 text-sm text-slate-400">
          This boundary intentionally prevents local key generation and any inferred license inventory or entitlement status.
        </p>
      </section>
    </main>
  );
}
