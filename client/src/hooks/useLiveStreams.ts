import { useCallback, useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription, type RealtimeUpdate } from "@/hooks/useRealtimeSubscription";
import type { LiveStreamItem } from "@/components/StreamaLivePlayer";

export function useLiveStreams() {
  const utils = trpc.useUtils();
  const { data: streams = [], isLoading } = trpc.liveStreams.listLive.useQuery();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Automatically select the newest live stream if none is selected
  useEffect(() => {
    if (streams.length > 0 && (!selectedId || !streams.some((s) => s.id === selectedId))) {
      setSelectedId(streams.id);
    } else if (streams.length === 0) {
      setSelectedId(null);
    }
  }, [streams, selectedId]);

  const handleRealtimeUpdate = useCallback(
    (update: RealtimeUpdate) => {
      if (update.type === "live_stream") {
        utils.liveStreams.listLive.invalidate();
        const payload = update.data as { action?: string; stream?: LiveStreamItem } | undefined;
        // Auto-focus newly triggered real-time AI media drops
        if (payload?.action === "created" && payload.stream?.streamType === "ai_drop") {
          setSelectedId(payload.stream.id);
        }
      }
    },
    [utils]
  );

  useRealtimeSubscription({
    channels: ["streams:live"],
    onUpdate: handleRealtimeUpdate,
  });

  const activeStream = (streams.find((s) => s.id === selectedId) ?? streams ?? null) as LiveStreamItem | null;

  return {
    streams: streams as LiveStreamItem[],
    activeStream,
    setSelectedId,
    isLoading,
  };
}
