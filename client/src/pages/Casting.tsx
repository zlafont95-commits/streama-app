/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import {
  Cast,
  CheckCircle2,
  CircleAlert,
  Info,
  Loader2,
  MonitorUp,
  Radio,
  RefreshCw,
  ShieldCheck,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { useMedia } from "@/contexts/MediaContext";
import { useBrowserCasting } from "@/hooks/useBrowserCasting";

function AvailabilityBadge({ value }: { value: "unknown" | "available" | "unavailable" }) {
  if (value === "available") {
    return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-200/15 px-2 py-1 text-xs font-bold text-emerald-100"><Wifi className="h-3.5 w-3.5" /> Picker may show a target</span>;
  }
  if (value === "unavailable") {
    return <span className="inline-flex items-center gap-1 rounded-full bg-slate-400/15 px-2 py-1 text-xs font-bold text-slate-200"><WifiOff className="h-3.5 w-3.5" /> No target reported</span>;
  }
  return <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/15 px-2 py-1 text-xs font-bold text-amber-100"><RefreshCw className="h-3.5 w-3.5" /> Availability not reported</span>;
}

export default function Casting() {
  const { currentMedia, audioRef, videoRef } = useMedia();
  const browserCasting = useBrowserCasting({ currentMedia, audioRef, videoRef });

  const openRemotePlayback = async () => {
    const result = await browserCasting.requestRemotePlayback();
    if (result.ok) toast.info("The browser’s remote playback picker opened. The browser determines whether a session connects.");
    else toast.error(result.message);
  };

  const openAirPlay = () => {
    const result = browserCasting.requestAirPlay();
    if (result.ok) toast.info("The Apple-native target picker opened. Streama has not established a session until the browser reports one.");
    else toast.error(result.message);
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="max-w-4xl">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Cast className="h-4 w-4" /> Browser-native casting</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Device Casting</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">Open browser-native target controls for the media currently playing in Streama. Streama does not scan networks, pair devices, retain device identifiers, or claim a remote session before the browser reports one.</p>
      </header>

      <section aria-label="Browser-native casting controls" className="mt-8 rounded-2xl border border-violet-200/20 bg-slate-950/80 p-5 sm:p-7">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3"><h2 className="text-xl font-black">Browser-native target controls</h2><AvailabilityBadge value={browserCasting.remoteAvailability} /></div>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{currentMedia ? <>Current media: <span className="font-semibold text-slate-200">{currentMedia.title}</span>. These controls apply only to this authorized Streama media element.</> : "Choose an approved Streama track, podcast, or video first. A casting picker cannot open without current media."}</p>
            {browserCasting.remoteState === "connected" && <p className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-emerald-100"><CheckCircle2 className="h-4 w-4" /> The browser reports an active remote playback connection.</p>}
            {browserCasting.remoteState === "connecting" && <p className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-amber-100"><Loader2 className="h-4 w-4 animate-spin" /> The browser reports that remote playback is connecting.</p>}
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <button onClick={openRemotePlayback} disabled={!browserCasting.hasCurrentMedia || !browserCasting.supportsRemotePlayback || browserCasting.remoteState === "opening"} className="inline-flex items-center gap-2 rounded-xl bg-violet-200 px-4 py-2.5 text-sm font-black text-slate-950 disabled:cursor-not-allowed disabled:opacity-45"><MonitorUp className="h-4 w-4" /> Open remote playback picker</button>
            <button onClick={openAirPlay} disabled={!browserCasting.hasCurrentMedia || !browserCasting.supportsAirPlayPicker} className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/40 px-4 py-2.5 text-sm font-bold text-cyan-100 disabled:cursor-not-allowed disabled:opacity-45"><Radio className="h-4 w-4" /> Open AirPlay picker</button>
          </div>
        </div>
        <div className="mt-6 flex gap-3 border-l-2 border-amber-200/50 pl-4 text-sm leading-6 text-slate-400"><Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-100" /><p><span className="font-semibold text-slate-200">Google Cast SDK integration remains unconfigured.</span> Browser remote playback may expose compatible targets where the browser supports it, but Streama will not label a device as Chromecast-connected until a Google Cast sender application and receiver configuration are supplied.</p></div>
      </section>

      <aside className="mt-6 flex gap-3 rounded-2xl border border-dashed border-white/15 p-5 text-sm leading-6 text-slate-400"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" />Casting targets and remote-session state remain browser-owned. Device pairing and provider account management must happen in the corresponding browser or platform controls.</aside>
      {!browserCasting.hasCurrentMedia && <aside className="mt-4 flex gap-3 rounded-2xl border border-amber-200/20 bg-amber-200/[0.04] p-5 text-sm leading-6 text-amber-50"><CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-100" />No active Streama media is available for browser casting. Select an approved catalog item first; pending, rejected, or unlicensed catalog submissions remain unavailable.</aside>}
    </main>
  );
}
