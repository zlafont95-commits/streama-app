import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Camera, CircleAlert, Loader2, Phone, PhoneCall, PhoneOff, Video } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

const LiveKitMediaRoom = lazy(() => import("@/components/LiveKitMediaRoom"));

type CallSummary = {
  id: number;
  title: string;
  status: "waiting" | "active" | "ended";
  membershipStatus: "pending" | "accepted" | "declined" | "left";
  hostId: number;
  hostName: string;
  isHost: boolean;
};

export default function VideoChat() {
  const utils = trpc.useUtils();
  const [title, setTitle] = useState("");
  const [inviteeIds, setInviteeIds] = useState<number[]>([]);
  const [selectedCallId, setSelectedCallId] = useState<number | null>(null);
  const [joinRequested, setJoinRequested] = useState(false);
  const [liveKitError, setLiveKitError] = useState<string | null>(null);
  const [connectionState, setConnectionState] = useState<"idle" | "requesting" | "connecting" | "connected" | "failed">("idle");

  const configuration = trpc.videoCall.configuration.useQuery();
  const calls = trpc.videoCall.listMine.useQuery();
  const eligibleContacts = trpc.videoCall.eligibleContacts.useQuery();
  const visibleFriends = trpc.presence.listVisibleFriends.useQuery();
  const onlineFriendIds = useMemo(() => new Set(visibleFriends.data?.map(friend => friend.id) ?? []), [visibleFriends.data]);

  const selectedCall = useMemo(
    () => (calls.data as CallSummary[] | undefined)?.find(call => call.id === selectedCallId),
    [calls.data, selectedCallId],
  );

  useEffect(() => {
    if (!selectedCallId && calls.data?.length) setSelectedCallId(calls.data[0].id);
  }, [calls.data, selectedCallId]);

  useEffect(() => {
    setJoinRequested(false);
    setLiveKitError(null);
    setConnectionState("idle");
  }, [selectedCallId]);

  const callDetails = trpc.videoCall.getCall.useQuery(
    { callId: selectedCallId ?? 1 },
    { enabled: Boolean(selectedCallId && selectedCall?.membershipStatus === "accepted") },
  );
  const joinToken = trpc.videoCall.getJoinToken.useQuery(
    { callId: selectedCallId ?? 1 },
    { enabled: Boolean(joinRequested && selectedCallId && selectedCall?.membershipStatus === "accepted") },
  );
  const liveKitData = joinToken.data;

  useEffect(() => {
    if (joinRequested && liveKitData && connectionState === "requesting") setConnectionState("connecting");
  }, [connectionState, joinRequested, liveKitData]);

  const refreshCalls = async () => {
    await Promise.all([
      utils.videoCall.listMine.invalidate(),
      utils.videoCall.getCall.invalidate(),
    ]);
  };
  const handleCallUpdate = useCallback((update: unknown) => {
    if (!update || typeof update !== "object" || !("type" in update)) return;
    if (update.type === "video_call") void refreshCalls();
    if (update.type === "presence") void utils.presence.listVisibleFriends.invalidate();
  }, [utils.videoCall, utils.presence]);
  useRealtimeSubscription({ channels: [], onUpdate: handleCallUpdate });

  const createCall = trpc.videoCall.create.useMutation({
    onSuccess: async result => {
      toast.success("Private call invitations sent.");
      setTitle("");
      setInviteeIds([]);
      setSelectedCallId(result.callId);
      await refreshCalls();
    },
    onError: error => toast.error(error.message),
  });
  const respond = trpc.videoCall.respond.useMutation({
    onSuccess: async () => {
      toast.success("Call invitation updated.");
      await refreshCalls();
    },
    onError: error => toast.error(error.message),
  });
  const start = trpc.videoCall.start.useMutation({
    onSuccess: refreshCalls,
    onError: error => toast.error(error.message),
  });
  const end = trpc.videoCall.end.useMutation({
    onSuccess: async () => {
      setJoinRequested(false);
      setConnectionState("idle");
      await refreshCalls();
    },
    onError: error => toast.error(error.message),
  });

  const toggleInvitee = (userId: number) => {
    setInviteeIds(current => current.includes(userId)
      ? current.filter(id => id !== userId)
      : [...current, userId]);
  };

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    createCall.mutate({ title, participantIds: inviteeIds });
  };

  const isHost = Boolean(selectedCall?.isHost);
  const leaveMediaRoom = () => {
    setJoinRequested(false);
    setConnectionState("idle");
    setLiveKitError(null);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 pb-12 text-foreground">
      <header className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">LiveKit video rooms</p>
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">Private Video Chat</h1>
          <p className="mt-2 max-w-2xl text-sm text-white/65">
            Calls are invite-only. Streama issues a short-lived room token only after each participant explicitly accepts an invitation.
          </p>
        </div>
        <div className={`inline-flex items-center gap-2 text-sm ${configuration.data?.configured ? "text-emerald-300" : "text-amber-300"}`}>
          <span className={`h-2.5 w-2.5 rounded-full ${configuration.data?.configured ? "bg-emerald-400" : "bg-amber-400"}`} />
          {configuration.data?.configured ? "Secure call service ready" : "Call service needs LiveKit configuration"}
        </div>
      </header>

      {!configuration.data?.configured && !configuration.isLoading && (
        <div className="flex gap-3 border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p>Video-call rooms remain unavailable until the LiveKit Cloud server URL, API key, and API secret are configured on the server. No browser-side secret fallback is used.</p>
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="space-y-6">
          <form onSubmit={handleCreate} className="space-y-4 border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center gap-2 text-white"><PhoneCall className="h-5 w-5 text-cyan-300" /><h2 className="font-semibold">Start a private call</h2></div>
            <input
              value={title}
              onChange={event => setTitle(event.target.value)}
              placeholder="Call topic"
              className="w-full border border-white/15 bg-black/20 px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-cyan-300"
              maxLength={160}
              required
            />
            <div className="space-y-2 border border-white/10 bg-white/[0.02] p-3" aria-label="Accepted friends eligible for this private call">
              <p className="text-xs text-white/55">Only accepted Streama friends are eligible. Members who are not connected are never shown.</p>
              {eligibleContacts.isLoading && <p className="text-sm text-white/50">Loading eligible contacts…</p>}
              {eligibleContacts.error && <p className="text-sm text-rose-200">Unable to load eligible contacts: {eligibleContacts.error.message}</p>}
              {eligibleContacts.data?.map(contact => (
                <label key={contact.id} className="flex cursor-pointer items-center gap-2 text-sm text-white">
                  <input type="checkbox" checked={inviteeIds.includes(contact.id)} onChange={() => toggleInvitee(contact.id)} />
                  <span>{contact.name}</span>
                  {onlineFriendIds.has(contact.id) ? (
                    <span className="ml-auto inline-flex items-center gap-1 text-xs text-emerald-300"><span className="h-2 w-2 rounded-full bg-emerald-400" />Online · available</span>
                  ) : (
                    <span className="ml-auto text-xs text-white/40">Availability hidden or offline</span>
                  )}
                </label>
              ))}
              {!eligibleContacts.isLoading && !eligibleContacts.error && !eligibleContacts.data?.length && <p className="text-sm text-white/50">Add and accept a friend connection before creating a private call.</p>}
            </div>
            <button
              type="submit"
              disabled={!configuration.data?.configured || createCall.isPending || !inviteeIds.length}
              className="flex w-full items-center justify-center gap-2 bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createCall.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Phone className="h-4 w-4" />}
              Send private invitations
            </button>
          </form>

          <section className="border border-white/10 bg-white/[0.03] p-5">
            <h2 className="mb-3 font-semibold text-white">Your call invitations</h2>
            <div className="space-y-2">
              {(calls.data as CallSummary[] | undefined)?.map(call => (
                <button
                  key={call.id}
                  type="button"
                  onClick={() => setSelectedCallId(call.id)}
                  className={`w-full p-3 text-left ${selectedCallId === call.id ? "bg-cyan-300/15 ring-1 ring-cyan-300/60" : "bg-white/[0.03] hover:bg-white/[0.07]"}`}
                >
                  <div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-medium text-white">{call.title}</span><span className="text-xs capitalize text-white/50">{call.status}</span></div>
                  <p className="mt-1 text-xs text-white/45">Hosted by {call.hostName} · invitation {call.membershipStatus}</p>
                </button>
              ))}
              {!calls.data?.length && <p className="text-sm text-white/45">No current private call invitations.</p>}
            </div>
          </section>
        </aside>

        <main className="min-h-[560px] border border-white/10 bg-slate-950/70 p-5">
          {!selectedCall && <div className="flex min-h-[500px] flex-col items-center justify-center text-center"><Video className="mb-4 h-12 w-12 text-cyan-300" /><h2 className="text-xl font-semibold text-white">Select or create a private call</h2><p className="mt-2 max-w-sm text-sm text-white/50">A room appears here only after a Streama invitation exists.</p></div>}
          {selectedCall && selectedCall.membershipStatus === "pending" && (
            <div className="flex min-h-[500px] flex-col items-center justify-center text-center"><PhoneCall className="mb-4 h-12 w-12 text-cyan-300" /><h2 className="text-xl font-semibold text-white">Accept this invitation?</h2><p className="mt-2 max-w-md text-sm text-white/50">Accepting enables a later, separate choice to join the secure media room. Your camera and microphone do not turn on automatically.</p><div className="mt-6 flex gap-3"><button onClick={() => respond.mutate({ callId: selectedCall.id, response: "accepted" })} className="bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950">Accept</button><button onClick={() => respond.mutate({ callId: selectedCall.id, response: "declined" })} className="border border-white/20 px-4 py-2 text-sm text-white">Decline</button></div></div>
          )}
          {selectedCall && selectedCall.membershipStatus === "declined" && <div className="flex min-h-[500px] items-center justify-center text-center text-white/50">You declined this private call invitation.</div>}
          {selectedCall && selectedCall.membershipStatus === "accepted" && (!joinRequested || liveKitError) && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-start"><div><p className="text-sm text-cyan-300">Private room</p><h2 className="mt-1 text-2xl font-semibold text-white">{selectedCall.title}</h2><p className="mt-2 text-sm text-white/50">{callDetails.data?.participants.length ?? 0} invited participant(s) · status {selectedCall.status}</p></div><div className="flex gap-2">{isHost && selectedCall.status === "waiting" && <button onClick={() => start.mutate({ callId: selectedCall.id })} className="bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950">Start room</button>}{isHost && selectedCall.status !== "ended" && <button onClick={() => end.mutate({ callId: selectedCall.id })} className="border border-rose-300/50 px-4 py-2 text-sm text-rose-200">End room</button>}</div></div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{callDetails.data?.participants.map(participant => <div key={participant.id} className="bg-white/[0.04] p-4"><p className="truncate font-medium text-white">{participant.name ?? "Streama member"}</p><p className="mt-1 text-xs capitalize text-white/45">{participant.status}</p></div>)}</div>
              {selectedCall.status === "active" ? <div className="flex min-h-[240px] flex-col items-center justify-center border border-dashed border-cyan-300/25 bg-cyan-300/[0.03] text-center"><Camera className="mb-3 h-10 w-10 text-cyan-300" /><h3 className="font-semibold text-white">Ready to join securely</h3><p className="mt-2 max-w-md text-sm text-white/50">Selecting Join requests a short-lived, room-scoped token. Your browser then asks permission before publishing audio or video.</p><button disabled={joinToken.isFetching || !configuration.data?.configured} onClick={() => { setLiveKitError(null); setConnectionState("requesting"); setJoinRequested(true); }} className="mt-5 bg-cyan-300 px-5 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50">{joinToken.isFetching ? "Preparing secure connection…" : "Join secure call"}</button>{joinToken.error && <p className="mt-3 text-sm text-rose-200">{joinToken.error.message}</p>}{liveKitError && <p role="alert" className="mt-3 max-w-md text-sm text-rose-200">{liveKitError}</p>}</div> : <div className="flex min-h-[240px] items-center justify-center text-center text-sm text-white/45">The host has not started this call room yet.</div>}
            </div>
          )}
          {liveKitData && joinRequested && !liveKitError && <div className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-3 border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-3" role="status" aria-live="polite"><div><p className="text-sm font-semibold text-white">{connectionState === "connected" ? "Secure call connected" : connectionState === "connecting" ? "Connecting to secure call…" : "Preparing secure call…"}</p><p className="mt-1 text-xs text-white/50">{connectionState === "connected" ? "Audio and video are available only to accepted participants in this room." : "Your browser may ask for camera and microphone permission."}</p></div><div className="flex gap-2"><button type="button" onClick={leaveMediaRoom} className="border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:border-cyan-300/60">Leave call</button>{isHost && selectedCall && selectedCall.status !== "ended" && <button type="button" onClick={() => end.mutate({ callId: selectedCall.id })} disabled={end.isPending} className="border border-rose-300/50 px-3 py-2 text-xs font-semibold text-rose-200 disabled:opacity-50">{end.isPending ? "Ending…" : "End call"}</button>}</div></div><Suspense fallback={<div className="flex h-[620px] items-center justify-center text-sm text-white/60" role="status">Loading secure call controls…</div>}><LiveKitMediaRoom token={liveKitData.token} serverUrl={liveKitData.serverUrl} onConnected={() => setConnectionState("connected")} onDisconnected={() => { setJoinRequested(false); setConnectionState("idle"); void refreshCalls(); }} onError={() => { setJoinRequested(false); setConnectionState("failed"); setLiveKitError("LiveKit could not establish a secure media connection. Verify the server-side LiveKit URL and credentials before retrying."); toast.error("Secure media connection unavailable."); }} /></Suspense></div>}
        </main>
      </div>
    </div>
  );
}
