import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { type RealtimeUpdate, useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";
import { COMPANION_LABELS, COMPANION_TYPES, getCompanionEvolution, type CompanionType } from "@shared/companion";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";

const companionTint: Record<CompanionType, string> = {
  lumina: "from-fuchsia-500 to-violet-500",
  rhythmix: "from-cyan-400 to-blue-600",
  sonicwing: "from-orange-400 to-rose-500",
  harmonia: "from-emerald-400 to-teal-600",
  echoform: "from-indigo-400 to-slate-600",
};

const companionAvatar: Record<CompanionType, string> = {
  lumina: "/manus-storage/streama-companion-lumina_e0d3436d.png",
  rhythmix: "/manus-storage/streama-companion-rhythmix_de1e881c.png",
  sonicwing: "/manus-storage/streama-companion-sonicwing_9e21188d.png",
  harmonia: "/manus-storage/streama-companion-harmonia_ae7e235c.png",
  echoform: "/manus-storage/streama-companion-echoform_9d91abb8.png",
};

const auraRing = {
  cyan: "ring-cyan-200/80 shadow-cyan-400/30",
  violet: "ring-violet-200/80 shadow-violet-400/30",
  rose: "ring-rose-200/80 shadow-rose-400/30",
  emerald: "ring-emerald-200/80 shadow-emerald-400/30",
  amber: "ring-amber-200/80 shadow-amber-400/30",
} as const;

function auraClassFor(appearance: string | null) {
  try {
    const accent = JSON.parse(appearance ?? "{}").accent as keyof typeof auraRing | undefined;
    return accent ? `ring-2 ${auraRing[accent]}` : "";
  } catch {
    return "";
  }
}

function CompanionOrb({ petType, className = "" }: { petType: CompanionType; className?: string }) {
  return <span aria-hidden="true" className={`relative grid h-14 w-14 place-items-center overflow-hidden rounded-[42%_58%_52%_48%/55%_45%_55%_45%] bg-gradient-to-br ${companionTint[petType]} shadow-lg shadow-black/30 ${className}`}><img src={companionAvatar[petType]} alt="" className="h-full w-full object-contain" /></span>;
}

function routeCategoryFor(pathname: string): "discover" | "playlists" | "watch_party" | "social" | "rewards" | "history" | "general" {
  if (pathname.includes("discover") || pathname.includes("search") || pathname.includes("music")) return "discover";
  if (pathname.includes("playlist") || pathname.includes("queue")) return "playlists";
  if (pathname.includes("watch-party") || pathname.includes("streaming")) return "watch_party";
  if (pathname.includes("social") || pathname.includes("chat") || pathname.includes("group")) return "social";
  if (pathname.includes("reward") || pathname.includes("points") || pathname.includes("achievement")) return "rewards";
  if (pathname.includes("history") || pathname.includes("activity")) return "history";
  return "general";
}

function CompanionOnboarding({ onDismiss }: { onDismiss: () => void }) {
  const utils = trpc.useUtils();
  const [selectedType, setSelectedType] = useState<CompanionType>("lumina");
  const [name, setName] = useState(COMPANION_LABELS.lumina.label);
  const selectMutation = trpc.companion.select.useMutation({ onSuccess: () => { void utils.companion.getState.invalidate(); onDismiss(); } });
  const choose = (petType: CompanionType) => { setSelectedType(petType); setName(COMPANION_LABELS[petType].label); };

  return <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/80 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="companion-welcome-title">
    <section className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-900 p-5 text-slate-100 shadow-2xl sm:p-8">
      <div className="flex items-start justify-between gap-4"><div><p className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-300"><Sparkles className="h-4 w-4" /> Your Streama companion</p><h2 id="companion-welcome-title" className="text-3xl font-bold">Choose a companion for your journey.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">Your companion can roam across Streama, grow through your activity, and offer optional assistance. You stay in control of every suggestion and can change roaming preferences later.</p></div><button type="button" onClick={onDismiss} className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Choose a companion later"><X className="h-5 w-5" /></button></div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{COMPANION_TYPES.map(type => { const item = COMPANION_LABELS[type]; const selected = type === selectedType; return <button key={type} type="button" onClick={() => choose(type)} className={`rounded-2xl border p-4 text-left transition ${selected ? "border-cyan-300 bg-cyan-400/10" : "border-white/10 bg-white/[0.03] hover:border-white/30"}`} aria-pressed={selected}><CompanionOrb petType={type} className="mb-4" /><strong className="block text-base">{item.label}</strong><span className="mt-1 block text-xs font-medium text-cyan-200">{item.skillLabel}</span><span className="mt-3 block text-xs leading-5 text-slate-300">{item.description}</span></button>; })}</div>
      <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-end"><label className="flex-1 text-sm font-medium text-slate-200">Give {COMPANION_LABELS[selectedType].label} a name<input value={name} onChange={event => setName(event.target.value.slice(0, 64))} maxLength={64} className="mt-2 w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2.5 text-white outline-none ring-cyan-300 focus:ring-2" /></label><button type="button" disabled={!name.trim() || selectMutation.isPending} onClick={() => selectMutation.mutate({ petType: selectedType, displayName: name.trim() })} className="rounded-xl bg-cyan-300 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60">{selectMutation.isPending ? "Choosing…" : `Choose ${name || COMPANION_LABELS[selectedType].label}`}</button></div>
      {selectMutation.error ? <p className="mt-3 text-sm text-rose-300">We could not save your companion. Please try again.</p> : null}
    </section>
  </div>;
}

export default function CompanionExperience() {
  const [location, navigate] = useLocation();
  const { user, isAuthenticated, loading } = useAuth();
  const stateQuery = trpc.companion.getState.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const utils = trpc.useUtils();
  const [deferred, setDeferred] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [guidance, setGuidance] = useState<{ guidance: string; destination: { path: string; label: string }; fallback: boolean } | null>(null);
  const [liveFeedback, setLiveFeedback] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const interactMutation = trpc.companion.interact.useMutation({
    onSuccess: () => void utils.companion.getState.invalidate(),
    onError: () => setLiveFeedback("Your companion could not save that interaction. Please try again."),
  });
  const roamMutation = trpc.companion.setRoaming.useMutation({
    onSuccess: () => void utils.companion.getState.invalidate(),
    onError: () => setLiveFeedback("Your companion's roaming setting could not be updated. Please try again."),
  });
  const askMutation = trpc.companion.ask.useMutation({
    onSuccess: result => {
      setReply(result.reply);
      setLiveFeedback(result.fallback ? "The live companion model is unavailable, so a safe fallback response was used." : null);
    },
    onError: () => setLiveFeedback("Your companion could not answer right now. Please try again."),
  });
  const guideMutation = trpc.companion.guide.useMutation({
    onSuccess: result => {
      setGuidance(result);
      setLiveFeedback(result.fallback ? "The live companion model is unavailable, so a safe fallback guide was used." : null);
    },
    onError: () => setLiveFeedback("Your companion could not create a skill guide right now. Please try again."),
  });
  const handleCompanionEvent = useCallback((update: RealtimeUpdate) => {
    if (!update.type.startsWith("companion:")) return;
    const label = update.type === "companion:level_up" ? "Your companion reached a new level." : update.type === "companion:skill_unlocked" ? "A companion skill was unlocked." : update.type === "companion:experience" ? `Your companion gained ${update.experienceEarned ?? 0} XP.` : "Your companion updated.";
    setLiveFeedback(label);
    void utils.companion.getState.invalidate();
  }, [utils]);
  useRealtimeSubscription({
    channels: user?.id ? [`user:${user.id}`] : [],
    enabled: isAuthenticated && Boolean(user?.id),
    onUpdate: handleCompanionEvent,
  });

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const companion = stateQuery.data?.companion;
  const petType = companion?.petType as CompanionType | undefined;
  const auraClass = auraClassFor(companion?.appearance ?? null);

  const showOnboarding = isAuthenticated && !loading && !stateQuery.isLoading && !companion && !deferred;
  const activityLabel = useMemo(() => companion ? `Level ${companion.level} · ${companion.experience} XP` : "", [companion]);
  const evolution = useMemo(() => companion ? getCompanionEvolution(companion.level) : null, [companion]);
  const isSensitiveRoute = ["/checkout", "/stripe-checkout", "/payment-success", "/payment-history", "/subscription", "/subscription-manager", "/oauth-callback", "/companion/multiplayer"].some(route => location === route || location.startsWith(`${route}/`));
  const roamingClass = companion?.roamingEnabled && !reducedMotion && !expanded ? "streama-companion-roam" : "left-[86%] top-[84%] -translate-x-1/2 -translate-y-1/2";

  if (!isAuthenticated || isSensitiveRoute) return null;
  return <>{showOnboarding ? <CompanionOnboarding onDismiss={() => setDeferred(true)} /> : null}{companion && petType ? <div className="pointer-events-none fixed inset-0 z-40" aria-live="polite">
    <div className={`pointer-events-auto absolute transition-transform duration-300 ease-out ${roamingClass}`}>
      {expanded ? <section className="absolute bottom-full right-0 mb-3 w-[min(21rem,calc(100vw-2rem))] rounded-2xl border border-white/10 bg-slate-950/95 p-4 text-slate-100 shadow-2xl backdrop-blur" aria-label={`${companion.displayName} companion panel`}><div className="flex items-center gap-3"><CompanionOrb petType={petType} className={auraClass} /><div><p className="font-bold">{companion.displayName}</p><p className="text-xs text-cyan-200">{COMPANION_LABELS[petType].skillLabel} · {activityLabel}</p></div><button className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" onClick={() => setExpanded(false)} aria-label="Close companion panel"><X className="h-4 w-4" /></button></div><p className="mt-3 text-sm leading-5 text-slate-300">{COMPANION_LABELS[petType].description}</p>{liveFeedback ? <p className="mt-3 rounded-lg bg-emerald-300/10 px-3 py-2 text-xs leading-5 text-emerald-100" role="status">{liveFeedback}</p> : null}{evolution ? <p className="mt-3 rounded-lg bg-amber-300/10 px-3 py-2 text-xs leading-5 text-amber-100">{evolution.current.label} stage · {evolution.next ? `${evolution.next.minLevel - companion.level} level${evolution.next.minLevel - companion.level === 1 ? "" : "s"} to ${evolution.next.label}` : "Highest evolution reached"}</p> : null}<div className="mt-4 flex flex-wrap gap-2"><button onClick={() => interactMutation.mutate({ interactionType: "pet", route: window.location.pathname })} className="rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/15">Give a pat</button><button disabled={guideMutation.isPending} onClick={() => guideMutation.mutate({ routeCategory: routeCategoryFor(window.location.pathname) })} className="rounded-lg bg-violet-300/15 px-3 py-2 text-sm font-medium text-violet-100 hover:bg-violet-300/25 disabled:opacity-60">{guideMutation.isPending ? "Thinking…" : "Skill guide"}</button><button onClick={() => roamMutation.mutate({ roamingEnabled: !companion.roamingEnabled })} className="rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/15">{companion.roamingEnabled ? "Pause roaming" : "Enable roaming"}</button></div><form className="mt-3 flex gap-2" onSubmit={event => { event.preventDefault(); askMutation.mutate({ message }); }}><label className="sr-only" htmlFor="companion-message">Ask your companion</label><input id="companion-message" value={message} onChange={event => setMessage(event.target.value)} placeholder={`Ask ${companion.displayName}…`} maxLength={500} className="min-w-0 flex-1 rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-300" /><button disabled={askMutation.isPending} className="rounded-lg bg-cyan-300 px-3 text-slate-950 disabled:opacity-60" aria-label="Ask companion"><Send className="h-4 w-4" /></button></form>{guidance ? <div className="mt-3 rounded-lg bg-violet-300/10 p-3 text-sm leading-5 text-violet-50"><p>{guidance.guidance}</p><button type="button" onClick={() => { navigate(guidance.destination.path); setExpanded(false); }} className="mt-3 rounded-lg bg-violet-200 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-violet-100">{guidance.destination.label}</button><p className="mt-2 text-xs text-violet-100">Only opens after you choose it.</p></div> : null}{reply ? <p className="mt-3 rounded-lg bg-cyan-300/10 p-3 text-sm leading-5 text-cyan-50">{reply}</p> : null}</section> : null}
      <button type="button" onClick={() => setExpanded(value => !value)} className={`group flex items-center gap-3 rounded-full border border-white/15 bg-slate-950/90 py-2 pl-2 pr-4 text-left text-white shadow-xl backdrop-blur transition hover:border-cyan-300/80 ${companion.roamingEnabled && !reducedMotion && !expanded ? "animate-[pulse_4s_ease-in-out_infinite]" : ""}`} aria-expanded={expanded} aria-label={`Open ${companion.displayName} companion`}><CompanionOrb petType={petType} className={`h-11 w-11 scale-90 ${auraClass}`} /><span><strong className="block text-sm">{companion.displayName}</strong><span className="block text-xs text-cyan-200">{COMPANION_LABELS[petType].skillLabel}</span></span><MessageCircle className="h-4 w-4 text-cyan-200" /></button>
    </div>
  </div> : null}</>;
}
