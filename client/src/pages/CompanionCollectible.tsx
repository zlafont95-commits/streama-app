/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * This off-chain readiness surface never mints, lists, prices, transfers, or
 * trades companions. Any future blockchain feature requires separate user
 * approval, wallet, marketplace, legal, and moderation implementation.
 */
import React, { useState } from "react";
import { BadgeCheck, FileCheck2, Loader2, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function CompanionCollectible() {
  const utils = trpc.useUtils();
  const state = trpc.companion.collectibleState.useQuery();
  const [acknowledged, setAcknowledged] = useState(false);
  const approve = trpc.companion.approveCollectible.useMutation({
    onSuccess: async () => {
      setAcknowledged(false);
      toast.success("Collectible metadata readiness approved. No blockchain asset has been created.");
      await utils.companion.collectibleState.invalidate();
    },
    onError: error => toast.error(error.message || "Collectible approval could not be saved."),
  });
  const revoke = trpc.companion.revokeCollectibleApproval.useMutation({
    onSuccess: async () => {
      toast.success("Collectible metadata approval has been revoked.");
      await utils.companion.collectibleState.invalidate();
    },
    onError: error => toast.error(error.message || "Approval could not be revoked."),
  });

  if (state.isLoading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-200"><Loader2 className="h-5 w-5 animate-spin text-amber-200" /> Checking companion collectible readiness…</main>;
  if (state.error) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100"><h1 className="text-2xl font-bold">Companion collectibles are temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">Refresh to retrieve your owner-controlled collectible readiness state.</p></section></main>;

  const data = state.data;
  const companion = data?.companion;
  const collectible = data?.collectible;
  const collectibleOwner = Boolean(companion && collectible && collectible.ownerId === companion.userId);
  const collectibleOwnedElsewhere = Boolean(collectible && !collectibleOwner);
  const approved = collectibleOwner && collectible?.status === "approved";
  return <main className="mx-auto min-h-[70vh] w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-amber-200"><Sparkles className="h-4 w-4" /> Owner-controlled companion collectibles</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Legend Collectible Readiness</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">A companion unlocks this readiness record at Legend level {data?.requiredLevel ?? 20}. It is a private Streama metadata approval—not an NFT, wallet connection, token, sale, trade, or statement of value.</p></header>{!companion ? <section className="mt-7 rounded-2xl border border-white/10 bg-slate-950/80 p-7"><LockKeyhole className="h-8 w-8 text-amber-200" /><h2 className="mt-4 text-xl font-bold">Choose a companion first</h2><p className="mt-2 text-sm leading-6 text-slate-400">After you choose and grow a companion, its Legend milestone can unlock collectible readiness.</p><Link href="/companion" className="mt-5 inline-flex rounded-xl bg-amber-200 px-4 py-2.5 text-sm font-bold text-slate-950">Open companion dashboard</Link></section> : <section className="mt-7 grid gap-5 lg:grid-cols-[0.95fr_1.05fr]"><article className="rounded-2xl border border-amber-200/20 bg-gradient-to-br from-amber-300/15 to-slate-950 p-6"><BadgeCheck className="h-7 w-7 text-amber-100" /><p className="mt-5 text-sm font-semibold uppercase tracking-[0.13em] text-amber-100">{companion.displayName}</p><h2 className="mt-2 text-3xl font-black">Level {companion.level}</h2><p className="mt-3 text-sm leading-6 text-slate-300">{data?.reason}</p><div className="mt-5 rounded-xl bg-black/20 p-4 text-sm"><p className="font-bold">Eligibility</p><p className="mt-1 text-slate-300">{data?.eligible ? "Unlocked at the Legend milestone" : `${Math.max(0, (data?.requiredLevel ?? 20) - companion.level)} level${Math.max(0, (data?.requiredLevel ?? 20) - companion.level) === 1 ? "" : "s"} to go`}</p></div></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><h2 className="flex items-center gap-2 text-xl font-bold"><FileCheck2 className="h-5 w-5 text-amber-200" /> Collectible metadata record</h2><p className="mt-2 text-sm leading-6 text-slate-400">If you approve, Streama snapshots only display-safe companion traits such as type, level, evolution, affinity, and signature skill. Private listening, conversations, location, and payment data are excluded.</p>{!data?.eligible ? <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-300">Keep growing through normal Streama activities. There is no purchase shortcut and no market value is implied.</div> : collectibleOwnedElsewhere ? <div role="status" className="mt-5 rounded-xl border border-amber-200/20 bg-amber-200/[0.06] p-4 text-sm text-amber-100">This metadata record is not owned by the account that owns this companion, so it cannot be changed here.</div> : approved ? <div className="mt-5 space-y-4"><div className="rounded-xl border border-emerald-200/20 bg-emerald-200/10 p-4"><p className="flex items-center gap-2 font-bold text-emerald-100"><ShieldCheck className="h-4 w-4" /> Owner approval recorded</p><p className="mt-2 text-sm leading-6 text-slate-300">Your metadata readiness snapshot is prepared, but no blockchain asset, marketplace listing, or trade has been created.</p>{collectible?.metadataFingerprint ? <p className="mt-3 break-all font-mono text-xs text-emerald-100/80">Fingerprint: {collectible.metadataFingerprint}</p> : null}</div><button onClick={() => revoke.mutate()} disabled={revoke.isPending} className="rounded-xl border border-rose-200/30 px-4 py-2.5 text-sm font-bold text-rose-100 hover:bg-rose-200/10 disabled:opacity-50">Revoke metadata approval</button></div> : <div className="mt-5"><label className="flex cursor-pointer gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm leading-6 text-slate-300"><input type="checkbox" checked={acknowledged} onChange={event => setAcknowledged(event.target.checked)} className="mt-1 h-4 w-4 accent-amber-200" /><span>I understand this creates only a private Streama collectible-readiness record. It does not mint an NFT, connect a wallet, enable selling or trading, guarantee value, or authorize Streama to act on my behalf.</span></label><button onClick={() => approve.mutate({ ownerAcknowledgement: true })} disabled={!acknowledged || approve.isPending} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-200 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50">{approve.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileCheck2 className="h-4 w-4" />} Approve metadata readiness</button></div>}</article></section>}<section className="mt-5 rounded-2xl border border-white/10 bg-slate-950/80 p-6"><h2 className="text-lg font-bold">Before any blockchain minting or marketplace use</h2><p className="mt-2 text-sm leading-6 text-slate-400">Streama still needs a user-approved blockchain choice, wallet connection design, marketplace policy, legal review, moderation and fraud controls, regional eligibility checks, and a separate final mint confirmation. Until then, collectible readiness remains private and off-chain.</p></section></main>;
}
