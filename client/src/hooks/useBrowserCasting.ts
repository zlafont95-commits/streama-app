/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * This Streama source code may not be copied, distributed, modified, or used
 * without Zachary Lafontaine's prior written permission and a signed license.
 */

import { useEffect, useMemo, useState } from "react";
import type { RefObject } from "react";

type CastableMediaElement = HTMLMediaElement & {
  webkitShowPlaybackTargetPicker?: () => void;
};

export type BrowserCastingStatus = "unavailable" | "idle" | "opening" | "connected" | "connecting";

type BrowserCastingInput = {
  currentMedia: { id: string; type: "audio" | "video" } | null;
  audioRef: RefObject<HTMLAudioElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
};

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "The browser did not open a remote playback picker.";
}

/**
 * Uses only browser-provided media controls. This hook intentionally does not claim Chromecast discovery
 * or a successful receiver connection: those need
 * a configured Google Cast sender/receiver integration and real user action.
 */
export function useBrowserCasting({ currentMedia, audioRef, videoRef }: BrowserCastingInput) {
  const [mediaElement, setMediaElement] = useState<CastableMediaElement | null>(null);
  const [remoteState, setRemoteState] = useState<BrowserCastingStatus>("unavailable");
  const [remoteAvailability, setRemoteAvailability] = useState<"unknown" | "available" | "unavailable">("unknown");

  useEffect(() => {
    const element = currentMedia?.type === "video" ? videoRef.current : audioRef.current;
    setMediaElement(element ?? null);
  }, [audioRef, currentMedia?.id, currentMedia?.type, videoRef]);

  const remote = useMemo(() => {
    if (!mediaElement || !("remote" in mediaElement)) return null;
    return mediaElement.remote;
  }, [mediaElement]);

  useEffect(() => {
    if (!remote) {
      setRemoteState("unavailable");
      setRemoteAvailability("unknown");
      return;
    }

    const syncState = () => {
      if (remote.state === "connected") setRemoteState("connected");
      else if (remote.state === "connecting") setRemoteState("connecting");
      else setRemoteState("idle");
    };

    let active = true;
    let availabilityCallbackId: number | undefined;
    syncState();
    remote.addEventListener("connect", syncState);
    remote.addEventListener("connecting", syncState);
    remote.addEventListener("disconnect", syncState);

    remote.watchAvailability(available => {
      if (active) setRemoteAvailability(available ? "available" : "unavailable");
    }).then(id => {
      availabilityCallbackId = id;
    }).catch(() => {
      if (active) setRemoteAvailability("unknown");
    });

    return () => {
      active = false;
      remote.removeEventListener("connect", syncState);
      remote.removeEventListener("connecting", syncState);
      remote.removeEventListener("disconnect", syncState);
      if (availabilityCallbackId !== undefined) remote.cancelWatchAvailability(availabilityCallbackId);
    };
  }, [remote]);

  const requestRemotePlayback = async () => {
    if (!remote) return { ok: false as const, message: "Remote playback is not available for the current browser and media player." };

    setRemoteState("opening");
    try {
      await remote.prompt();
      if (remote.state === "connected") setRemoteState("connected");
      else if (remote.state === "connecting") setRemoteState("connecting");
      else setRemoteState("idle");
      return { ok: true as const };
    } catch (error) {
      setRemoteState(remote.state === "connected" ? "connected" : "idle");
      return { ok: false as const, message: errorMessage(error) };
    }
  };

  const requestAirPlay = () => {
    if (!mediaElement?.webkitShowPlaybackTargetPicker) {
      return { ok: false as const, message: "AirPlay target selection is not available for the current browser and media player." };
    }

    try {
      mediaElement.webkitShowPlaybackTargetPicker();
      return { ok: true as const };
    } catch (error) {
      return { ok: false as const, message: errorMessage(error) };
    }
  };

  return {
    hasCurrentMedia: Boolean(currentMedia && mediaElement),
    supportsRemotePlayback: Boolean(remote),
    supportsAirPlayPicker: Boolean(mediaElement?.webkitShowPlaybackTargetPicker),
    remoteAvailability,
    remoteState,
    requestRemotePlayback,
    requestAirPlay,
  };
}
