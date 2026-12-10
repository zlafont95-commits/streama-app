import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Bot, BrainCircuit, Mic, PhoneOff, Send, Sparkles, Trash2, X } from "lucide-react";
import { LiveKitRoom, RoomAudioRenderer, useVoiceAssistant, BarVisualizer } from "@livekit/components-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";

type RouteCategory = "discover" | "music" | "video" | "podcast" | "social" | "library" | "settings" | "general";

function routeCategoryFor(pathname: string): RouteCategory {
  if (pathname.includes("discover") || pathname.includes("search")) return "discover";
  if (pathname.includes("music") || pathname.includes("queue")) return "music";
  if (pathname.includes("video") || pathname.includes("watch-party")) return "video";
  if (pathname.includes("podcast")) return "podcast";
  if (pathname.includes("social") || pathname.includes("chat") || pathname.includes("group")) return "social";
  if (pathname.includes("playlist") || pathname.includes("library")) return "library";
  if (pathname.includes("setting") || pathname.includes("profile")) return "settings";
  return "general";
}

function MiltonVoiceStatus({ onDisconnect }: { onDisconnect: () => void }) {
  const { state, audioTrack } = useVoiceAssistant();
  return (
    <div className="mt-3 flex items-center justify-between rounded-xl border border-sky-400/30 bg-sky-950/50 px-3 py-2">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
        <div>
          <p className="text-xs font-semibold text-sky-100">Milton Live ({state})</p>
          <p className="text-[11px] text-sky-300">Speak naturally — private session</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {audioTrack && <BarVisualizer state={state} barCount={4} trackRef={audioTrack} className="h-5 w-10" />}
        <button
          type="button"
          onClick={onDisconnect}
          className="flex items-center gap-1 rounded-lg bg-rose-500/90 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500"
        >
          <PhoneOff className="h-3.5 w-3.5" /> End
        </button>
      </div>
    </div>
  );
}

export default function StreamaAssistant() {
  const [location, navigate] = useLocation();
  const { isAuthenticated, loading } = useAuth();
  const utils = trpc.useUtils();
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState<{ guidance: string; destination: { path: string; label: string }; fallback: boolean } | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [voiceSession, setVoiceSession] = useState<{ serverUrl: string; token: string; roomName: string } | null>(null);
  const startVoiceMutation = trpc.streamaAssistant.startVoiceSession.useMutation({
    onSuccess: data => {
      setVoiceSession({ serverUrl: data.serverUrl, token: data.token, roomName: data.roomName });
      setStatus("Connected to Milton voice assistant.");
    },
    onError: err => setStatus(err.message || "Could not start Milton voice session."),
  });

  const stateQuery = trpc.streamaAssistant.getState.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const settingsMutation = trpc.streamaAssistant.updateSettings.useMutation({
    onSuccess: (_, input) => { void utils.streamaAssistant.getState.invalidate(); setStatus(input.enabled === false ? "Assistant disabled for this account. Stored feedback remains until you clear memory." : "Assistant settings saved."); },
    onError: () => setStatus("Assistant settings could not be saved. Please try again."),
  });
  const askMutation = trpc.streamaAssistant.ask.useMutation({
    onSuccess: result => {
      setReply(result);
      setStatus(result.fallback ? "The live assistant model is unavailable, so a safe fallback was used." : result.enabled ? null : "Enable the assistant before requesting guidance.");
    },
    onError: () => setStatus("The assistant could not respond right now. Please try again."),
  });
  const feedbackMutation = trpc.streamaAssistant.recordFeedback.useMutation({
    onSuccess: result => setStatus(result.accepted ? "Thanks—your explicit feedback will improve future guidance for this account." : result.reason ?? "Learning is disabled for this account."),
    onError: () => setStatus("Feedback could not be saved. Please try again."),
  });
  const clearMutation = trpc.streamaAssistant.clearMemory.useMutation({
    onSuccess: () => { setReply(null); setStatus("Your stored assistant feedback has been cleared and learning is off."); void utils.streamaAssistant.getState.invalidate(); },
    onError: () => setStatus("Assistant memory could not be cleared. Please try again."),
  });

  const state = stateQuery.data;
  const routeCategory = routeCategoryFor(location);
  const isSensitiveRoute = ["/checkout", "/stripe-checkout", "/payment-success", "/payment-history", "/subscription", "/subscription-manager", "/oauth-callback"].some(route => location === route || location.startsWith(`${route}/`));
  if (!isAuthenticated || loading || isSensitiveRoute) return null;

  const enableAssistant = () => settingsMutation.mutate({ enabled: true, learningEnabled: false });
  const toggleLearning = () => settingsMutation.mutate({ learningEnabled: !state?.learningEnabled });

  const autoTriggeredRef = useRef(false);
  useEffect(() => {
    if (autoTriggeredRef.current || loading || !isAuthenticated) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("milton") === "1") {
      autoTriggeredRef.current = true;
      setExpanded(true);
      startVoiceMutation.mutate({ routeCategory });
    }
  }, [loading, isAuthenticated, routeCategory]);

  return <div className="pointer-events-none fixed inset-0 z-50" aria-live="polite">
    <div className="pointer-events-auto absolute bottom-5 left-5 sm:bottom-7 sm:left-7">
      {expanded ? <section className="mb-3 w-[min(24rem,calc(100vw-2.5rem))] rounded-2xl border border-sky-300/20 bg-slate-950/95 p-4 text-slate-100 shadow-2xl shadow-slate-950/60 backdrop-blur" aria-label="Streama Assistant panel">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-300 to-violet-400 text-slate-950"><BrainCircuit className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1"><p className="font-semibold text-slate-100">Streama Assistant</p><p className="mt-0.5 text-xs leading-5 text-sky-100">Optional, account-owned guidance across Streama. It never acts without you.</p></div>
          <button type="button" onClick={() => setExpanded(false)} className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-slate-100" aria-label="Close Streama Assistant"><X className="h-4 w-4" /></button>
        </div>

        {status ? <p role="status" className="mt-3 rounded-lg bg-sky-300/10 px-3 py-2 text-xs leading-5 text-sky-50">{status}</p> : null}

        {!state?.enabled ? <div className="mt-4 rounded-xl border border-sky-300/15 bg-sky-300/[0.06] p-3"><p className="text-sm leading-5 text-slate-200">Enable the assistant to receive optional guidance. Learning remains off until you choose it.</p><button type="button" disabled={settingsMutation.isPending} onClick={enableAssistant} className="mt-3 rounded-lg bg-sky-300 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-200 disabled:opacity-60">{settingsMutation.isPending ? "Enabling…" : "Enable Assistant"}</button></div> : <>
          <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={toggleLearning} disabled={settingsMutation.isPending} className={`rounded-lg px-3 py-2 text-xs font-semibold ${state.learningEnabled ? "bg-emerald-300 text-slate-950" : "bg-slate-800 text-slate-200"}`}>{state.learningEnabled ? "Learning from feedback: On" : "Learning from feedback: Off"}</button><button type="button" onClick={() => settingsMutation.mutate({ enabled: false })} disabled={settingsMutation.isPending} className="rounded-lg bg-rose-300/15 px-3 py-2 text-xs font-semibold text-rose-100 hover:bg-rose-300/25 disabled:opacity-60">Disable assistant</button><button type="button" onClick={() => clearMutation.mutate()} disabled={clearMutation.isPending} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-60"><Trash2 className="h-3.5 w-3.5" />{clearMutation.isPending ? "Clearing…" : "Clear memory"}</button></div>
          <form className="mt-3 flex gap-2" onSubmit={event => { event.preventDefault(); askMutation.mutate({ message, routeCategory }); }}><label className="sr-only" htmlFor="streama-assistant-message">Ask Streama Assistant</label><input id="streama-assistant-message" value={message} onChange={event => setMessage(event.target.value)} maxLength={500} placeholder="Ask how to use this part of Streama…" className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none ring-sky-300 focus:ring-2" /><button type="submit" disabled={askMutation.isPending} className="rounded-lg bg-violet-300 px-3 text-slate-950 hover:bg-violet-200 disabled:opacity-60" aria-label="Ask Streama Assistant"><Send className="h-4 w-4" /></button></form>
          {reply ? <div className="mt-3 rounded-xl bg-violet-300/10 p-3"><p className="text-sm leading-5 text-violet-50">{reply.guidance}</p><button type="button" onClick={() => { navigate(reply.destination.path); setExpanded(false); }} className="mt-3 rounded-lg bg-violet-200 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-violet-100">{reply.destination.label}</button><p className="mt-2 text-xs text-violet-100">This opens only after you choose it.</p><div className="mt-3 flex gap-2"><button type="button" onClick={() => feedbackMutation.mutate({ signal: "helpful", routeCategory })} disabled={feedbackMutation.isPending || !state.learningEnabled} className="rounded-md bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700 disabled:opacity-50">Helpful</button><button type="button" onClick={() => feedbackMutation.mutate({ signal: "not_helpful", routeCategory })} disabled={feedbackMutation.isPending || !state.learningEnabled} className="rounded-md bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700 disabled:opacity-50">Not helpful</button></div></div> : null}
        </>}
      </section> : null}
      <button type="button" onClick={() => setExpanded(value => !value)} className="group flex items-center gap-2 rounded-full border border-sky-300/25 bg-slate-950/90 py-2 pl-3 pr-4 text-left text-slate-100 shadow-xl shadow-slate-950/50 backdrop-blur hover:border-sky-200/80" aria-expanded={expanded} aria-label="Open Streama Assistant"><span className="grid h-8 w-8 place-items-center rounded-full bg-sky-300 text-slate-950"><Bot className="h-4 w-4" /></span><span><strong className="block text-sm">Streama Assistant</strong><span className="block text-xs text-sky-100">Guidance you control</span></span><Sparkles className="h-4 w-4 text-violet-200" /></button>
    </div>
  </div>;
}
