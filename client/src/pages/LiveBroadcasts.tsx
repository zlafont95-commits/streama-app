import React, { useState } from "react";
import { Radio, Video, Sparkles, Plus, Tv } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLiveStreams } from "@/hooks/useLiveStreams";
import { StreamaLivePlayer } from "@/components/StreamaLivePlayer";

export default function LiveBroadcasts() {
  const { streams, activeStream, setSelectedId, isLoading } = useLiveStreams();
  const utils = trpc.useUtils();
  const [showStudio, setShowStudio] = useState(false);
  const [title, setTitle] = useState("");
  const [streamType, setStreamType] = useState<"video" | "audio_dj" | "ai_drop">("video");
  const [protocol, setProtocol] = useState<"hls" | "webrtc" | "direct">("hls");
  const [playbackUrl, setPlaybackUrl] = useState("");
  const [trackOrPrompt, setTrackOrPrompt] = useState("");

  const goLiveMutation = trpc.liveStreams.goLive.useMutation({
    onSuccess: (created) => {
      utils.liveStreams.listLive.invalidate();
      setSelectedId(created.id);
      setTitle("");
      setPlaybackUrl("");
      setTrackOrPrompt("");
      setShowStudio(false);
    },
  });

  const endStreamMutation = trpc.liveStreams.updateStream.useMutation({
    onSuccess: () => {
      utils.liveStreams.listLive.invalidate();
    },
  });

  const handleStartBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !playbackUrl.trim()) return;

    goLiveMutation.mutate({
      title: title.trim(),
      streamType,
      protocol,
      playbackUrl: playbackUrl.trim(),
      metadata:
        streamType === "ai_drop"
          ? { prompt: trackOrPrompt }
          : streamType === "audio_dj"
          ? { current_track: trackOrPrompt }
          : {},
    });
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
            <Radio className="h-4 w-4 text-red-400 animate-pulse" /> Real-Time Broadcasts
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Live Video, DJ Sets &amp; AI Drops
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowStudio((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-200 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-100"
        >
          <Plus className="h-4 w-4" />
          {showStudio ? "Close Studio" : "Go Live / Push Drop"}
        </button>
      </header>

      {showStudio && (
        <form
          onSubmit={handleStartBroadcast}
          className="mt-6 grid gap-4 rounded-2xl border border-cyan-200/30 bg-slate-900/90 p-5 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">Broadcast Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Late Night Synth DJ Set / AI Visual Drop"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-cyan-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">Stream Type</label>
            <select
              value={streamType}
              onChange={(e) => {
                const next = e.target.value as "video" | "audio_dj" | "ai_drop";
                setStreamType(next);
                if (next === "ai_drop") setProtocol("direct");
              }}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-cyan-200 focus:outline-none"
            >
              <option value="video">Live Video Stream</option>
              <option value="audio_dj">Live Audio / DJ Set / Radio</option>
              <option value="ai_drop">Real-Time AI Media Drop</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">Playback Protocol</label>
            <select
              value={protocol}
              onChange={(e) => setProtocol(e.target.value as "hls" | "webrtc" | "direct")}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-cyan-200 focus:outline-none"
            >
              <option value="hls">HLS (.m3u8)</option>
              <option value="webrtc">WebRTC (WHEP Ultra-Low Latency)</option>
              <option value="direct">Direct Media URL (MP4 / MP3 / WAV)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">
              {streamType === "ai_drop" ? "AI Prompt (Optional)" : "Current Track / Info (Optional)"}
            </label>
            <input
              type="text"
              value={trackOrPrompt}
              onChange={(e) => setTrackOrPrompt(e.target.value)}
              placeholder={streamType === "ai_drop" ? "Cyberpunk ambient generative loop..." : "Track 01 - Midnight Pulse"}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-cyan-200 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase text-slate-400">
              Stream Playback URL (.m3u8, WHEP endpoint, or direct media URL)
            </label>
            <input
              type="url"
              required
              value={playbackUrl}
              onChange={(e) => setPlaybackUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-cyan-200 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 sm:col-span-2">
            {goLiveMutation.error && (
              <p className="text-xs text-red-400">{goLiveMutation.error.message}</p>
            )}
            <button
              type="submit"
              disabled={goLiveMutation.isPending}
              className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50"
            >
              {goLiveMutation.isPending ? "Starting..." : "Publish Live Stream"}
            </button>
          </div>
        </form>
      )}

      {/* Active Player Stage */}
      <section className="mt-8">
        {isLoading ? (
          <div className="flex h-72 items-center justify-center rounded-2xl border border-white/10 bg-slate-900/60 text-sm text-slate-400">
            Tuning into live channels...
          </div>
        ) : activeStream ? (
          <div className="space-y-4">
            <StreamaLivePlayer
              stream={activeStream}
              onStreamEnd={(id: string) => endStreamMutation.mutate({ id, isLive: false })}
            />
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/80 p-4">
              <div>
                <h2 className="text-lg font-bold text-white">{activeStream.title}</h2>
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  Protocol: {activeStream.protocol} • Mode: {activeStream.streamType.replace("_", " ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => endStreamMutation.mutate({ id: activeStream.id, isLive: false })}
                className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20"
              >
                End Stream
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-white/10 bg-slate-900/60 px-6 py-14 text-center">
            <Tv className="mx-auto h-10 w-10 text-cyan-200" />
            <h2 className="mt-4 text-xl font-bold">No active live streams right now</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              Click <span className="font-semibold text-cyan-200">Go Live / Push Drop</span> above to launch an HLS/WebRTC video stream, a live DJ radio feed, or a real-time AI media drop.
            </p>
          </div>
        )}
      </section>

      {/* Active Live Channels Switcher */}
      {streams.length > 0 && (
        <section className="mt-10">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            On Air Now ({streams.length})
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {streams.map((item) => {
              const isSelected = activeStream?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-cyan-200 bg-cyan-200/10"
                      : "border-white/10 bg-slate-900/70 hover:border-white/25"
                  }`}
                >
                  <div className="rounded-xl bg-slate-800 p-2.5 text-cyan-200">
                    {item.streamType === "audio_dj" ? (


                        <Radio className="h-5 w-5" />
                      ) : item.streamType === "ai_drop" ? (
                        <Sparkles className="h-5 w-5" />
                      ) : (
                        <Tv className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs uppercase tracking-wider text-slate-400">
                        {item.streamType.replace("_", " ")}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
  );
}
