/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * DJ controls are enforced by protected server procedures. This page does not
 * assume a client-side role is authoritative.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { AudioLines, Disc3, Loader2, SlidersHorizontal, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

const DEFAULT_DJ_SETTINGS = {
  allowGuestSkip: false,
  allowGuestVote: true,
  allowGuestAdd: true,
  autoPlayNext: true,
  crossfadeDuration: 3,
  volumeControl: "host_only" as const,
  skipThreshold: 50,
};

type DjSettings = typeof DEFAULT_DJ_SETTINGS;

function isSharedVolume(settings: unknown) {
  return Boolean(settings && typeof settings === "object" && "volumeControl" in settings && (settings as { volumeControl?: unknown }).volumeControl === "all_users");
}

export default function DJMode() {
  const utils = trpc.useUtils();
  const queues = trpc.collaborativeQueue.listMine.useQuery(undefined, { staleTime: 10_000 });
  const [queueId, setQueueId] = useState<string | null>(null);
  const status = trpc.djMode.getDJModeStatus.useQuery({ queueId: queueId ?? "00000000-0000-0000-0000-000000000000" }, { enabled: queueId !== null });
  const [volume, setVolumeValue] = useState(80);

  useEffect(() => {
    if (!queueId && queues.data?.[0]) setQueueId(queues.data[0].id);
  }, [queueId, queues.data]);
  useEffect(() => {
    if (typeof status.data?.currentVolume === "number") setVolumeValue(status.data.currentVolume);
  }, [status.data?.currentVolume]);

  const activeQueue = useMemo(() => queues.data?.find(queue => queue.id === queueId) ?? null, [queues.data, queueId]);
  const refresh = useCallback(async () => Promise.all([utils.djMode.getDJModeStatus.invalidate(), utils.collaborativeQueue.listMine.invalidate()]), [utils.collaborativeQueue, utils.djMode]);
  const handleDJUpdate = useCallback((update: unknown) => {
    if (!update || typeof update !== "object" || !("type" in update) || update.type !== "dj_mode") return;
    void refresh();
  }, [refresh]);
  useRealtimeSubscription({ channels: queueId ? [`queue:${queueId}`] : [], onUpdate: handleDJUpdate });
  const enable = trpc.djMode.enableDJMode.useMutation({ onSuccess: async () => { toast.success("DJ mode enabled for this queue."); await refresh(); }, onError: error => toast.error(error.message) });
  const disable = trpc.djMode.disableDJMode.useMutation({ onSuccess: async () => { toast.success("DJ mode disabled."); await refresh(); }, onError: error => toast.error(error.message) });
  const updateVolume = trpc.djMode.setVolume.useMutation({ onSuccess: async () => { toast.success("Shared volume updated."); await refresh(); }, onError: error => { setVolumeValue(status.data?.currentVolume ?? 80); toast.error(error.message); } });

  if (queues.isLoading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-200"><Loader2 className="h-5 w-5 animate-spin text-fuchsia-200" /> Loading authorized queues…</main>;
  if (queues.error) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100"><h1 className="text-2xl font-bold">DJ controls are temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">Refresh to retrieve your hosted and joined queues.</p></section></main>;

  const canControlVolume = status.data?.isHost || isSharedVolume(status.data?.settings);
  return <main className="mx-auto min-h-[70vh] w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-fuchsia-200"><Disc3 className="h-4 w-4" /> Host-controlled listening</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">DJ Mode</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">Manage a DJ session only for queues where you are the host. Approved participants can view session status, while shared volume is available only when the host enables it.</p></header><section className="mt-7 grid overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80 lg:grid-cols-[minmax(220px,0.7fr)_minmax(0,1.3fr)]"><aside className="border-b border-white/10 lg:border-b-0 lg:border-r"><div className="border-b border-white/10 px-5 py-4"><h2 className="font-bold">Authorized queues</h2><p className="mt-1 text-sm text-slate-400">Hosted and explicitly joined</p></div>{queues.data?.length ? <nav className="divide-y divide-white/5">{queues.data.map(queue => <button key={queue.id} onClick={() => setQueueId(queue.id)} className={`w-full px-5 py-4 text-left ${queue.id === queueId ? "bg-fuchsia-200/10" : "hover:bg-white/[0.04]"}`}><span className="flex justify-between gap-3"><span className="truncate font-semibold">{queue.name}</span><span className="rounded-full bg-white/10 px-2 py-0.5 text-xs capitalize text-slate-300">{queue.role}</span></span><span className="mt-1 block text-xs text-slate-500">{queue.isDJMode ? "DJ mode active" : "Collaborative mode"}</span></button>)}</nav> : <div className="px-5 py-10 text-sm leading-6 text-slate-400">Create or join a queue before starting a DJ session.</div>}<Link href="/music-queue" className="m-4 inline-flex rounded-xl border border-fuchsia-200/35 px-3 py-2 text-sm font-bold text-fuchsia-100">Open Music Queue</Link></aside><div className="min-h-[440px]">{!activeQueue ? <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center"><AudioLines className="h-10 w-10 text-fuchsia-200/60" /><h2 className="mt-4 text-xl font-bold">Choose a queue</h2><p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">Select an authorized queue to review its DJ session controls.</p></div> : status.isLoading ? <div className="flex min-h-[400px] items-center justify-center gap-2 text-sm text-slate-400"><Loader2 className="h-4 w-4 animate-spin" /> Loading DJ state…</div> : status.error ? <div className="p-6 text-sm text-rose-200">This queue is no longer available to you.</div> : <div><header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-5"><div><p className="text-sm text-slate-400">Selected queue</p><h2 className="mt-1 text-2xl font-black">{activeQueue.name}</h2></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${status.data?.isDJMode ? "bg-fuchsia-200/15 text-fuchsia-100" : "bg-white/10 text-slate-300"}`}>{status.data?.isDJMode ? "DJ mode active" : "DJ mode off"}</span></header><div className="grid gap-5 p-6 md:grid-cols-2"><section className="rounded-xl border border-white/10 bg-white/[0.035] p-5"><h3 className="flex items-center gap-2 font-bold"><SlidersHorizontal className="h-4 w-4 text-fuchsia-200" /> Session control</h3>{status.data?.isHost ? <><p className="mt-2 text-sm leading-6 text-slate-400">You are the queue host. Enable DJ mode with Streama’s safe default session rules, or end the session at any time.</p><button onClick={() => status.data?.isDJMode ? disable.mutate({ queueId: activeQueue.id }) : enable.mutate({ queueId: activeQueue.id, settings: DEFAULT_DJ_SETTINGS })} disabled={enable.isPending || disable.isPending} className="mt-5 rounded-xl bg-fuchsia-200 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-50">{status.data?.isDJMode ? "Disable DJ mode" : "Enable DJ mode"}</button></> : <p className="mt-2 text-sm leading-6 text-slate-400">Only the queue host can enable, disable, reorder, skip, or transfer DJ controls. You may use shared volume only if the host enables it.</p>}</section><section className="rounded-xl border border-white/10 bg-white/[0.035] p-5"><h3 className="flex items-center gap-2 font-bold"><Volume2 className="h-4 w-4 text-cyan-200" /> Shared volume</h3><p className="mt-2 text-sm leading-6 text-slate-400">Current session volume: <span className="font-bold text-slate-200">{volume}%</span></p><input aria-label="Shared queue volume" type="range" min="0" max="100" value={volume} disabled={!canControlVolume || updateVolume.isPending} onChange={event => setVolumeValue(Number(event.target.value))} onMouseUp={() => canControlVolume && updateVolume.mutate({ queueId: activeQueue.id, volume })} onTouchEnd={() => canControlVolume && updateVolume.mutate({ queueId: activeQueue.id, volume })} className="mt-5 w-full accent-cyan-200 disabled:opacity-40" /><p className="mt-3 text-xs leading-5 text-slate-500">{canControlVolume ? "Changing the slider sends the selected volume to the protected session control." : "The host has not enabled participant volume control for this session."}</p></section></div></div>}</div></section></main>;
}
