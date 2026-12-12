import React from "react";
import { Radio, Sparkles, Tv } from "lucide-react";

export interface LiveStreamItem {
  id: string;
  creatorId: number;
  title: string;
  streamType: "video" | "audio_dj" | "ai_drop";
  playbackUrl: string;
  protocol: "hls" | "webrtc" | "direct";
  coverArtUrl?: string | null;
  isLive: boolean;
  metadata?: Record<string, unknown>;
  createdAt?: string | Date;
}

interface StreamaLivePlayerProps {
  stream: LiveStreamItem;
  onStreamEnd?: (id: string) => void;
}

export function StreamaLivePlayer({ stream }: StreamaLivePlayerProps) {
  const isAudio = stream.streamType === "audio_dj";

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950 shadow-2xl">
      {isAudio ? (
        <div className="flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-slate-900 via-cyan-950/30 to-slate-950 p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300">
            <Radio className="h-8 w-8 animate-pulse" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
              Live Audio DJ Feed
            </p>
            <h3 className="mt-1 text-xl font-bold text-white">{stream.title}</h3>
          </div>
          <audio
            src={stream.playbackUrl}
            controls
            autoPlay
            className="w-full max-w-md"
          />
        </div>
      ) : (
        <div className="relative aspect-video w-full bg-black">
          <video
            src={stream.playbackUrl}
            poster={stream.coverArtUrl ?? undefined}
            controls
            autoPlay
            playsInline
            className="h-full w-full object-contain"
          />
          <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-red-500/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
            {stream.streamType === "ai_drop" ? (
              <Sparkles className="h-3.5 w-3.5" />
            ) : (
              <Tv className="h-3.5 w-3.5" />
            )}
            LIVE
          </div>
        </div>
      )}
    </div>
  );
}
