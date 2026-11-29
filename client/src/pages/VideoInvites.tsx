/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Video invitations use server-owned pricing and authenticated recipient data.
 * Card checkout is intentionally unavailable until a verified provider flow exists.
 */
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Clock3, Loader2, Send, TicketCheck, Users, Video } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

function formatWhen(value: Date | string | null | undefined) {
  if (!value) return "No expiry recorded";
  return new Date(value).toLocaleString();
}

export default function VideoInvites() {
  const utils = trpc.useUtils();
  const pricing = trpc.users.getVideoInvitePricing.useQuery();
  const received = trpc.users.getReceivedVideoInvites.useQuery();
  const sent = trpc.users.getSentVideoInvites.useQuery();
  const refreshMembership = useCallback((update: unknown) => {
    if (!update || typeof update !== "object" || !("type" in update) || update.type !== "payment") return;
    void utils.subscription.getStatus.invalidate();
  }, [utils]);
  useRealtimeSubscription({ channels: [], onUpdate: refreshMembership });
  const account = trpc.subscription.getStatus.useQuery();
  const [duration, setDuration] = useState<number | null>(null);

  useEffect(() => {
    if (duration === null && pricing.data?.[0]) setDuration(pricing.data[0].durationMinutes);
  }, [duration, pricing.data]);

  const selectedPrice = useMemo(() => pricing.data?.find(option => option.durationMinutes === duration) ?? null, [duration, pricing.data]);
  const refresh = async () => Promise.all([utils.users.getReceivedVideoInvites.invalidate(), utils.users.getSentVideoInvites.invalidate(), utils.subscription.getStatus.invalidate()]);
  const respond = trpc.users.respondToVideoInvite.useMutation({ onSuccess: async result => { toast.success(result.message); await refresh(); }, onError: error => toast.error(error.message) });
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); };

  const loading = pricing.isLoading || received.isLoading || sent.isLoading || account.isLoading;
  if (loading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-200"><Loader2 className="h-5 w-5 animate-spin text-rose-200" /> Loading invitations…</main>;
  if (pricing.error || received.error || sent.error || account.error) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100"><h1 className="text-2xl font-bold">Video invitations are temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">Refresh to retrieve your authenticated invitations and current pricing.</p></section></main>;

  return <main className="mx-auto min-h-[70vh] w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-rose-200"><Video className="h-4 w-4" /> Verified invitations</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Video Invites</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">Existing invitations remain available to review and respond to. Creating new invitations is unavailable until Streama provides a consented contact selector; active-member enumeration is intentionally disabled.</p></header><section className="mt-7 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]"><form onSubmit={submit} className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><h2 className="flex items-center gap-2 text-xl font-bold"><Send className="h-5 w-5 text-rose-200" /> Send with points</h2><p className="mt-2 text-sm text-slate-400">Available points: <span className="font-bold text-slate-200">{account.data?.points ?? 0}</span></p><div className="mt-5 border border-amber-300/20 bg-amber-300/[0.06] p-4 text-sm leading-6 text-amber-100">New invitations are unavailable until a privacy-reviewed, consented recipient selector is implemented. Streama does not list active members as invite targets.</div><button disabled className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-200 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-50"><TicketCheck className="h-4 w-4" /> New invitations unavailable</button></form><section className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><h2 className="flex items-center gap-2 text-xl font-bold"><Users className="h-5 w-5 text-cyan-200" /> Received invitations</h2><div className="mt-5 space-y-3">{received.data?.length ? received.data.map(invite => <article key={invite.id} className="rounded-xl border border-white/10 bg-white/[0.035] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold">Invite from member #{invite.senderId}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Clock3 className="h-3.5 w-3.5" /> Expires {formatWhen(invite.expiresAt)}</p></div><span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold capitalize">{invite.status}</span></div>{invite.status === "pending" ? <div className="mt-4 flex gap-2"><button onClick={() => respond.mutate({ inviteId: invite.id, response: "accepted" })} disabled={respond.isPending} className="rounded-lg bg-cyan-200 px-3 py-1.5 text-sm font-bold text-slate-950 disabled:opacity-50">Accept</button><button onClick={() => respond.mutate({ inviteId: invite.id, response: "declined" })} disabled={respond.isPending} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm font-bold disabled:opacity-50">Decline</button></div> : null}</article>) : <p className="py-8 text-center text-sm text-slate-400">No received video invitations.</p>}</div></section></section><section className="mt-5 rounded-2xl border border-white/10 bg-slate-950/80 p-6"><h2 className="text-xl font-bold">Sent invitations</h2><div className="mt-4 grid gap-3 md:grid-cols-2">{sent.data?.length ? sent.data.map(invite => <article key={invite.id} className="rounded-xl border border-white/10 bg-white/[0.035] p-4"><p className="font-bold">To member #{invite.recipientId}</p><p className="mt-1 text-sm text-slate-400">{invite.pointsSpent ? `${invite.pointsSpent} points` : "No verified payment recorded"} · <span className="capitalize">{invite.status}</span></p><p className="mt-2 text-xs text-slate-500">Expires {formatWhen(invite.expiresAt)}</p></article>) : <p className="py-5 text-sm text-slate-400">You have not sent any video invitations.</p>}</div></section></main>;
}
