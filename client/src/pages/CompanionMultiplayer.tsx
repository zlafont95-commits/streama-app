/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Companion multiplayer is consent-first. Raw location is converted in-browser to
 * a coarse opaque community cell and is never sent to or stored by the server.
 */
import { useMemo, useState } from "react";
import { HeartHandshake, Loader2, MapPin, ShieldCheck, Sparkles, Swords, Users } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

function coarseCommunityCell(latitude: number, longitude: number) {
  // Deliberately coarse (~0.25 degree cells); raw coordinates remain only in browser memory.
  const latitudeCell = Math.floor((latitude + 90) * 4).toString(36);
  const longitudeCell = Math.floor((longitude + 180) * 4).toString(36);
  return `community_${latitudeCell}_${longitudeCell}`;
}

export default function CompanionMultiplayer() {
  const utils = trpc.useUtils();
  const { data: state, isLoading } = trpc.companionMultiplayer.getState.useQuery();
  const { data: nearby = [], isLoading: loadingNearby } = trpc.companionMultiplayer.listNearby.useQuery(undefined, { enabled: Boolean(state?.presence?.enabled) });
  const [selectedBreedingPartners, setSelectedBreedingPartners] = useState<number[]>([]);

  const setPresence = trpc.companionMultiplayer.setPresence.useMutation({
    onSuccess: () => {
      utils.companionMultiplayer.getState.invalidate();
      utils.companionMultiplayer.listNearby.invalidate();
    },
  });
  const battleInvite = trpc.companionMultiplayer.inviteBattle.useMutation({
    onSuccess: () => toast.success("Battle invitation sent. The other user must explicitly accept."),
    onError: error => toast.error(error.message),
  });
  const breedingSession = trpc.companionMultiplayer.createBreedingSession.useMutation({
    onSuccess: () => {
      toast.success("Breeding invitations sent. Every parent must accept before a session can complete.");
      setSelectedBreedingPartners([]);
    },
    onError: error => toast.error(error.message),
  });
  const respondBattle = trpc.companionMultiplayer.respondBattle.useMutation({ onSuccess: () => utils.companionMultiplayer.getState.invalidate() });
  const respondBreeding = trpc.companionMultiplayer.respondBreeding.useMutation({ onSuccess: () => utils.companionMultiplayer.getState.invalidate() });

  const nearbyEnabled = Boolean(state?.presence?.enabled);
  const canBreed = selectedBreedingPartners.length >= 1 && selectedBreedingPartners.length <= 2;
  const inviteCountLabel = useMemo(() => (selectedBreedingPartners.length === 2 ? "three-parent session" : "two-parent session"), [selectedBreedingPartners.length]);

  const enableNearby = () => {
    if (!navigator.geolocation) {
      toast.error("Nearby activities require a browser that supports location permission.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => {
        setPresence.mutate({ enabled: true, proximityCell: coarseCommunityCell(position.coords.latitude, position.coords.longitude), rangePreset: "same_cell", activityStatus: "available" });
      },
      () => toast.error("Location permission was not granted. Nearby activities remain off."),
      { enableHighAccuracy: false, maximumAge: 5 * 60_000, timeout: 10_000 },
    );
  };

  const toggleBreedingPartner = (userId: number) => {
    setSelectedBreedingPartners(current => {
      if (current.includes(userId)) return current.filter(id => id !== userId);
      if (current.length >= 2) {
        toast.message("Choose up to two nearby partners for a maximum of three parents.");
        return current;
      }
      return [...current, userId];
    });
  };

  return (
    <main className="w-full space-y-8 pb-20 text-white">
      <section className="rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-400/10 via-violet-500/10 to-transparent p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <div className="flex items-center gap-2 text-cyan-200"><MapPin className="h-5 w-5" /> Nearby companion activities</div>
            <h1 className="text-4xl font-black tracking-tight">Battle and breed by choice—not by tracking.</h1>
            <p className="text-white/70">Streama uses only an opaque, short-lived community cell after you opt in. Other users never see your exact location, distance, or direction. You can turn this off at any time.</p>
          </div>
          {nearbyEnabled ? (
            <button onClick={() => setPresence.mutate({ enabled: false })} disabled={setPresence.isPending} className="rounded-xl border border-white/20 px-4 py-3 font-semibold text-white/80 hover:bg-white/10 disabled:opacity-60">Turn nearby activities off</button>
          ) : (
            <button onClick={enableNearby} disabled={setPresence.isPending} className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 font-bold text-slate-950 hover:bg-cyan-200 disabled:opacity-60">
              {setPresence.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />} Enable nearby activities
            </button>
          )}
        </div>
        <div className="mt-6 grid gap-3 text-sm text-white/70 md:grid-cols-3">
          <p className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" /> No raw coordinates or movement history are stored.</p>
          <p className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" /> Every battle and breeding session requires explicit acceptance.</p>
          <p className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" /> Battles are friendly and have no entry fee, wager, or cash reward.</p>
        </div>
      </section>

      {isLoading ? (
        <div className="flex min-h-48 items-center justify-center text-white/60"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading companion multiplayer…</div>
      ) : !nearbyEnabled ? (
        <section className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-white/70"><Users className="mx-auto mb-3 h-10 w-10 text-violet-200" /> Enable nearby activities only when you want to discover other opted-in companions in your community.</section>
      ) : (
        <>
          {state?.invitations?.length ? (
            <section className="rounded-2xl border border-amber-300/25 bg-amber-300/10 p-6">
              <h2 className="flex items-center gap-2 text-xl font-bold"><Sparkles className="h-5 w-5 text-amber-200" /> Your pending invitations</h2>
              <div className="mt-4 space-y-3">
                {state.invitations.map(invitation => (
                  <div key={invitation.id} className="flex flex-col gap-3 rounded-xl bg-black/20 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-white/80">A nearby companion invited you to a <strong>{invitation.invitationType === "battle" ? "friendly battle" : "breeding session"}</strong>.</p>
                    <div className="flex gap-2">
                      <button onClick={() => invitation.invitationType === "battle" ? respondBattle.mutate({ invitationId: invitation.id, accept: true }) : respondBreeding.mutate({ invitationId: invitation.id, accept: true })} className="rounded-lg bg-emerald-300 px-3 py-2 text-sm font-bold text-slate-950">Accept</button>
                      <button onClick={() => invitation.invitationType === "battle" ? respondBattle.mutate({ invitationId: invitation.id, accept: false }) : respondBreeding.mutate({ invitationId: invitation.id, accept: false })} className="rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold">Decline</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-black">Opted-in companions nearby</h2><p className="text-sm text-white/60">Only companions sharing your coarse community cell and availability are shown.</p></div>{canBreed ? <button onClick={() => breedingSession.mutate({ recipientUserIds: selectedBreedingPartners })} disabled={breedingSession.isPending} className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-3 font-bold text-slate-950"><HeartHandshake className="h-4 w-4" /> Start {inviteCountLabel}</button> : null}</div>
            {loadingNearby ? <p className="text-white/60">Looking for opted-in companions…</p> : nearby.length === 0 ? <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-white/60">No opted-in companions are available in your nearby community right now.</div> : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {nearby.map(neighbor => {
                  const selected = selectedBreedingPartners.includes(neighbor.userId);
                  return <article key={neighbor.userId} className={`rounded-2xl border p-5 ${selected ? "border-violet-300/70 bg-violet-300/10" : "border-white/10 bg-white/5"}`}>
                    <div className="flex items-start justify-between gap-3"><div><p className="text-lg font-bold">{neighbor.companionName}</p><p className="text-sm text-white/60">{neighbor.petType} · Level {neighbor.level}</p></div><span className="rounded-full bg-emerald-300/15 px-2 py-1 text-xs text-emerald-200">{neighbor.label}</span></div>
                    <div className="mt-5 flex flex-wrap gap-2"><button onClick={() => battleInvite.mutate({ recipientUserId: neighbor.userId })} disabled={battleInvite.isPending} className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-3 py-2 text-sm font-bold text-slate-950"><Swords className="h-4 w-4" /> Invite to battle</button><button onClick={() => toggleBreedingPartner(neighbor.userId)} className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold"><HeartHandshake className="h-4 w-4" /> {selected ? "Selected for breeding" : "Select for breeding"}</button></div>
                  </article>;
                })}
              </div>
            )}
          </section>

          {state?.offspring?.length ? <section className="rounded-2xl border border-violet-300/20 bg-violet-300/5 p-6"><h2 className="text-xl font-bold">Your companion collection</h2><p className="mt-1 text-sm text-white/60">Offspring remain in your collection; you keep your original companion and can choose eligible companions later.</p><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{state.offspring.map(child => <div key={child.id} className="rounded-xl bg-black/20 p-4"><p className="font-bold">{child.displayName}</p><p className="text-sm text-violet-200">{child.primarySkill.replaceAll("_", " ")}</p></div>)}</div></section> : null}
        </>
      )}
    </main>
  );
}
