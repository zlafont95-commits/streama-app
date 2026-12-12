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
import { PET_NFT_PRODUCTS } from "@shared/petNft";

export default function PetNftProductPaths() {
  return <section aria-labelledby="nft-product-paths-heading" className="mt-6 rounded-2xl border border-amber-200/20 bg-amber-200/[0.04] p-5">
    <h2 id="nft-product-paths-heading" className="text-xl font-bold">Two separate NFT paths · both unavailable</h2>
    <p className="mt-2 text-sm leading-6 text-slate-300">A Streama-saved MemeCard is an off-chain record, not a blockchain token. Pet readiness or a wallet connection would not authorize minting, listing or transfer.</p>
    <div className="mt-5 grid gap-4 xl:grid-cols-2">{PET_NFT_PRODUCTS.map(product => {
      const reasonId = `nft-${product.kind}-reason`;
      return <article key={product.kind} data-nft-kind={product.kind} className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-100">Unavailable · approvals required</p>
        <h3 className="mt-2 text-lg font-bold">{product.label}</h3>
        <p className="mt-3 text-sm leading-6 text-slate-300">{product.intendedBehavior}</p>
        <p className="mt-3 text-sm font-semibold text-cyan-200">{product.readinessMinimumLevel === null ? "Live-pet minimum level: not approved" : `Existing snapshot readiness: Legend · level ${product.readinessMinimumLevel}`}</p>
        <p id={reasonId} className="mt-2 text-sm leading-6 text-slate-400">{product.disclosure}</p>
        <details className="mt-3 text-sm text-slate-300"><summary className="min-h-11 cursor-pointer py-2 font-semibold">Unresolved approvals</summary><ul className="mt-2 list-disc space-y-2 pl-5">{product.unresolvedGates.map(gate => <li key={gate}>{gate}</li>)}</ul></details>
        <div className="mt-4 flex flex-wrap gap-2">{["Connect wallet", "Mint NFT", "List or transfer"].map(label => <button key={label} type="button" disabled aria-describedby={reasonId} aria-label={`${label}: ${product.label}`} className="min-h-11 rounded-xl border border-white/10 px-3 py-2 text-sm font-semibold text-slate-400 disabled:cursor-not-allowed disabled:opacity-60">{label}</button>)}</div>
      </article>;
    })}</div>
    <p className="mt-4 text-xs leading-6 text-slate-400">NFT ownership does not grant copyright. Future public metadata may be difficult to remove; no value, earnings or sale is guaranteed. No account access, wallet connection or transaction is available from either path.</p>
  </section>;
}
