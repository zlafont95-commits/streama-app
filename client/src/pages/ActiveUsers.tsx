/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { useCallback } from "react";
import UserCard from "@/components/UserCard";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";
import { EyeOff, Loader2, Radio, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";

export default function ActiveUsers() {
  const utils = trpc.useUtils();
  const settings = trpc.presence.getSettings.useQuery();
  const visibleFriends = trpc.presence.listVisibleFriends.useQuery();
  const refreshVisibleFriends = useCallback(() => void utils.presence.listVisibleFriends.invalidate(), [utils.presence.listVisibleFriends]);
  const livePresence = useRealtimeSubscription({ channels: ["presence"], onUpdate: refreshVisibleFriends });
  const setVisibility = trpc.presence.setVisibility.useMutation({
    onSuccess: result => {
      toast.success(result.visibility === "friends" ? "Presence is now visible to accepted friends only." : "Presence is now hidden and the active heartbeat was cleared.");
      void utils.presence.getSettings.invalidate();
      void utils.presence.listVisibleFriends.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  if (settings.isLoading || visibleFriends.isLoading) return <main className="flex min-h-[60vh] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-emerald-200" /></main>;
  if (settings.error || visibleFriends.error) return <main className="mx-auto flex min-h-[60vh] w-full max-w-4xl items-center px-4 py-10 text-slate-100 sm:px-6"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 sm:p-10"><h1 className="text-3xl font-black tracking-tight">Presence is unavailable</h1><p className="mt-4 leading-7 text-slate-300">Your privacy setting or accepted-friend presence list could not be loaded. No status is shown until the server can confirm it.</p></section></main>;

  const friendsOnly = settings.data?.visibility === "friends";
  return <main className="mx-auto w-full max-w-4xl px-4 py-10 text-slate-100 sm:px-6"><section className="rounded-2xl border border-white/10 bg-slate-950/80 p-7 sm:p-10"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-emerald-200"><Radio className="h-4 w-4" /> Presence privacy</p><div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-start"><div className="max-w-2xl"><Users className="h-10 w-10 text-emerald-200" /><h1 className="mt-4 text-3xl font-black tracking-tight">Friends who chose to appear online</h1><p className="mt-4 leading-7 text-slate-300">Presence is opt-in. Streama shows only accepted friends who enabled friends-only visibility and recently recorded an authenticated foreground event. It does not show pages, media, location, devices, or last-seen timestamps.</p><p className="mt-3 text-xs font-semibold text-slate-400">{livePresence.isConnected ? "Live presence updates connected" : "Live presence updates reconnecting"}</p></div><div className="shrink-0 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm"><p className="font-bold">Your visibility</p><p className="mt-1 text-slate-400">{friendsOnly ? "Accepted friends only" : "Hidden"}</p></div></div><div className="mt-7 grid gap-3 border-y border-white/10 py-6 sm:grid-cols-2"><button type="button" onClick={() => setVisibility.mutate({ visibility: "friends" })} disabled={setVisibility.isPending || friendsOnly} className="rounded-xl border border-emerald-200/40 bg-emerald-200/10 p-4 text-left transition hover:bg-emerald-200/15 disabled:opacity-50"><Radio className="h-5 w-5 text-emerald-200" /><p className="mt-3 font-bold">Share with accepted friends</p><p className="mt-1 text-sm leading-6 text-slate-300">Record a foreground heartbeat only while this consent is enabled.</p></button><button type="button" onClick={() => setVisibility.mutate({ visibility: "hidden" })} disabled={setVisibility.isPending || !friendsOnly} className="rounded-xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:bg-white/[0.08] disabled:opacity-50"><EyeOff className="h-5 w-5 text-slate-200" /><p className="mt-3 font-bold">Keep presence hidden</p><p className="mt-1 text-sm leading-6 text-slate-300">Clear your current heartbeat and remove your account from friends’ active lists.</p></button></div><div className="mt-7"><h2 className="text-xl font-black">Currently visible friends</h2>{visibleFriends.data?.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{visibleFriends.data.map(friend => <UserCard key={friend.id} member={{ ...friend, supportingText: "Online" }} />)}</div> : <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-6 text-sm leading-6 text-slate-300"><ShieldCheck className="mb-3 h-5 w-5 text-emerald-200" />No accepted friend has a currently eligible opt-in presence record. This list never fills itself with generated accounts or inferred activity.</div>}</div></section></main>;
}
