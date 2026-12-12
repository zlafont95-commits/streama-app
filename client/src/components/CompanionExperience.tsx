import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { type RealtimeUpdate, useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";
import {
  COMPANION_LABELS,
  COMPANION_TYPES,
  getActiveCompanionSkill,
  getCompanionEvolution,
  type CompanionType,
} from "@shared/companion";
import {
  COMPANION_PET_REACTIONS,
  COMPANION_PRESENCE_VISUALS,
  getCompanionPresenceState,
  getCompanionRouteCategory,
  getCompanionRouteCue,
  isGlobalAiOverlaySensitiveRoute,
  isCompanionType,
} from "@/lib/companionPresence";
import { BrainCircuit, EyeOff, MessageCircle, PawPrint, RefreshCw, Send, Sparkles, Trash2, VolumeX, X } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";

type CompanionPreference = "hidden" | "quiet" | "deferred";
type AssistantRouteCategory = "discover" | "music" | "video" | "podcast" | "social" | "library" | "settings" | "general";

function assistantRouteCategoryFor(category: ReturnType<typeof getCompanionRouteCategory>): AssistantRouteCategory {
  if (category === "discover") return "discover";
  if (category === "playlists") return "library";
  if (category === "watch_party") return "video";
  if (category === "social") return "social";
  return "general";
}

function preferenceKey(userId: number, preference: CompanionPreference) {
  return `streama-companion-${preference}:${userId}`;
}

function readPreference(userId: number, preference: CompanionPreference) {
  try {
    return window.localStorage.getItem(preferenceKey(userId, preference)) === "true";
  } catch {
    return false;
  }
}

function writePreference(userId: number, preference: CompanionPreference, value: boolean) {
  try {
    window.localStorage.setItem(preferenceKey(userId, preference), String(value));
  } catch {
    // The control remains usable for this app session if storage is unavailable.
  }
}

function CompanionOrb({
  petType,
  className = "",
  quiet = false,
}: {
  petType: CompanionType;
  className?: string;
  quiet?: boolean;
}) {
  const visual = COMPANION_PRESENCE_VISUALS[petType];
  return (
    <span
      aria-hidden="true"
      data-pet-type={petType}
      className={`relative grid h-14 w-14 place-items-center overflow-hidden rounded-[42%_58%_52%_48%/55%_45%_55%_45%] bg-gradient-to-br ${visual.tint} shadow-lg shadow-black/30 ${quiet ? "" : visual.motionClass} ${className}`}
    >
      <img src={visual.avatar} alt="" className="h-full w-full object-contain" />
    </span>
  );
}

function CompanionOnboarding({
  onDismiss,
  onChosen,
}: {
  onDismiss: () => void;
  onChosen: () => void;
}) {
  const utils = trpc.useUtils();
  const [selectedType, setSelectedType] = useState<CompanionType>("lumina");
  const [name, setName] = useState(COMPANION_LABELS.lumina.label);
  const selectMutation = trpc.companion.select.useMutation({
    onSuccess: result => {
      const { created: _created, ...savedState } = result;
      utils.companion.getState.setData(undefined, savedState);
      void utils.companion.getState.invalidate();
      onChosen();
    },
  });
  const choose = (petType: CompanionType) => {
    setSelectedType(petType);
    setName(COMPANION_LABELS[petType].label);
  };

  const dialogRef = useRef<HTMLDivElement>(null);
  const dismissButtonRef = useRef<HTMLButtonElement>(null);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dismissButtonRef.current?.focus();
    const focusableSelector = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onDismissRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!first || !last) {
        event.preventDefault();
        dialog.focus();
      } else if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <div ref={dialogRef} tabIndex={-1} className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/80 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="companion-welcome-title">
      <section className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-900 p-5 text-slate-100 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-300"><Sparkles className="h-4 w-4" /> Your Streama companion</p>
            <h2 id="companion-welcome-title" className="text-3xl font-bold">Choose a companion for your journey.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">Choose whether to add an optional companion. If you choose “Maybe later,” that choice is saved only in this browser. Its saved pet, appearance, and growth stay tied to your account; suggestions are optional and you stay in control.</p>
          </div>
          <button ref={dismissButtonRef} type="button" onClick={onDismiss} className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Choose a companion later"><X className="h-5 w-5" /></button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {COMPANION_TYPES.map(type => {
            const item = COMPANION_LABELS[type];
            const selected = type === selectedType;
            const visual = COMPANION_PRESENCE_VISUALS[type];
            return (
              <button key={type} type="button" onClick={() => choose(type)} className={`rounded-2xl border p-4 text-left transition ${selected ? "border-cyan-300 bg-cyan-400/10" : "border-white/10 bg-white/[0.03] hover:border-white/30"}`} aria-pressed={selected}>
                <CompanionOrb petType={type} className={`mb-4 ring-2 ${visual.aura}`} quiet={!selected} />
                <strong className="block text-base">{item.label}</strong>
                <span className="mt-1 block text-xs font-medium text-cyan-200">{item.skillLabel}</span>
                <span className="mt-3 block text-xs leading-5 text-slate-300">{item.description}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-end">
          <label className="flex-1 text-sm font-medium text-slate-200">Give {COMPANION_LABELS[selectedType].label} a name<input value={name} onChange={event => setName(event.target.value.slice(0, 64))} maxLength={64} className="mt-2 w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2.5 text-white outline-none ring-cyan-300 focus:ring-2" /></label>
          <button type="button" disabled={!name.trim() || selectMutation.isPending} onClick={() => selectMutation.mutate({ petType: selectedType, displayName: name.trim() })} className="rounded-xl bg-cyan-300 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60">{selectMutation.isPending ? "Choosing…" : `Choose ${name || COMPANION_LABELS[selectedType].label}`}</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs leading-5 text-slate-400">Roaming starts off. You can enable it explicitly at any time.</p>
          <button type="button" onClick={onDismiss} className="min-h-11 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10">Maybe later</button>
        </div>
        {selectMutation.error ? <p className="mt-3 text-sm text-rose-300" role="alert">We could not save your companion. Please try again.</p> : null}
      </section>
    </div>
  );
}

export default function CompanionExperience() {
  const [location, navigate] = useLocation();
  const { user, isAuthenticated, loading } = useAuth();
  const userId = user?.id;
  const [preferenceUserId, setPreferenceUserId] = useState<number | null>(null);
  const [hidden, setHidden] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [deferred, setDeferred] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [guidance, setGuidance] = useState<{ guidance: string; destination: { path: string; label: string }; fallback: boolean } | null>(null);
  const [liveFeedback, setLiveFeedback] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [compactViewport, setCompactViewport] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const showCompanionRef = useRef<HTMLButtonElement>(null);
  const deferredCompanionRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const restoreLauncherFocusRef = useRef(false);
  const restoreShowFocusRef = useRef(false);
  const restoreDeferredFocusRef = useRef(false);
  const isSensitiveRoute = isGlobalAiOverlaySensitiveRoute(location);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      setHidden(false);
      setQuiet(false);
      setDeferred(false);
      setPreferenceUserId(null);
      return;
    }
    setHidden(readPreference(userId, "hidden"));
    setQuiet(readPreference(userId, "quiet"));
    setDeferred(readPreference(userId, "deferred"));
    setPreferenceUserId(userId);
  }, [isAuthenticated, userId]);

  const preferencesReady = Boolean(isAuthenticated && userId && preferenceUserId === userId);
  const stateQuery = trpc.companion.getState.useQuery(undefined, {
    enabled: preferencesReady && !isSensitiveRoute && !hidden,
    retry: false,
  });
  const companion = stateQuery.data?.companion;
  const petType = companion && isCompanionType(companion.petType) ? companion.petType : undefined;
  const routeCategory = useMemo(() => getCompanionRouteCategory(location), [location]);
  const routeCue = useMemo(() => petType ? getCompanionRouteCue(petType, routeCategory) : null, [petType, routeCategory]);
  const utils = trpc.useUtils();
  const assistantRouteCategory = useMemo(() => assistantRouteCategoryFor(routeCategory), [routeCategory]);
  const assistantStateQuery = trpc.streamaAssistant.getState.useQuery(undefined, {
    enabled: preferencesReady && !isSensitiveRoute && !hidden,
    retry: false,
  });
  const assistantState = assistantStateQuery.data;
  const [assistantReply, setAssistantReply] = useState<{ guidance: string; destination: { path: string; label: string }; fallback: boolean } | null>(null);
  const assistantSettingsMutation = trpc.streamaAssistant.updateSettings.useMutation({
    onSuccess: (_, input) => {
      void utils.streamaAssistant.getState.invalidate();
      setLiveFeedback(input.enabled === false ? "Streama Assistant disabled. Your pet companion remains available." : "Unified assistant settings saved.");
    },
    onError: () => setLiveFeedback("Unified assistant settings could not be saved. Please try again."),
  });
  const assistantAskMutation = trpc.streamaAssistant.ask.useMutation({
    onSuccess: result => {
      setAssistantReply(result);
      setLiveFeedback(result.fallback ? "The live assistant model is unavailable, so a safe fallback was used." : result.enabled ? null : "Enable Streama Assistant to receive unified guidance.");
    },
    onError: () => setLiveFeedback("The unified assistant could not respond right now. Please try again."),
  });
  const assistantFeedbackMutation = trpc.streamaAssistant.recordFeedback.useMutation({
    onSuccess: result => setLiveFeedback(result.accepted ? "Thanks—your explicit feedback will improve future guidance for this account." : result.reason ?? "Learning is disabled for this account."),
    onError: () => setLiveFeedback("Feedback could not be saved. Please try again."),
  });
  const assistantClearMutation = trpc.streamaAssistant.clearMemory.useMutation({
    onSuccess: () => { setAssistantReply(null); setLiveFeedback("Assistant memory cleared; learning is off. Your pet companion state was unchanged."); void utils.streamaAssistant.getState.invalidate(); },
    onError: () => setLiveFeedback("Assistant memory could not be cleared. Please try again."),
  });
  const activeSkill = useMemo(
    () => petType ? getActiveCompanionSkill(petType, stateQuery.data?.skills ?? []) : undefined,
    [petType, stateQuery.data?.skills],
  );
  const activityLabel = useMemo(
    () => companion ? `Level ${companion.level} · ${companion.experience} XP${activeSkill ? ` · ${activeSkill.skill.replaceAll("_", " ")} ${activeSkill.level}` : ""}` : "",
    [activeSkill, companion],
  );
  const evolution = useMemo(() => companion ? getCompanionEvolution(companion.level) : null, [companion]);

  const interactMutation = trpc.companion.interact.useMutation({
    onSuccess: () => {
      if (petType) setLiveFeedback(COMPANION_PET_REACTIONS[petType]);
      void utils.companion.getState.invalidate();
    },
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
    channels: userId ? [`user:${userId}`] : [],
    enabled: preferencesReady && isAuthenticated && Boolean(userId) && !isSensitiveRoute && !hidden && !quiet,
    onUpdate: handleCompanionEvent,
  });

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const syncCompactViewport = () => setCompactViewport(window.innerWidth <= 639 || window.innerHeight <= 360);
    syncCompactViewport();
    window.addEventListener("resize", syncCompactViewport);
    return () => window.removeEventListener("resize", syncCompactViewport);
  }, []);

  useEffect(() => {
    if (!preferencesReady || !userId) return;
    writePreference(userId, "hidden", hidden);
    writePreference(userId, "quiet", quiet);
    writePreference(userId, "deferred", deferred);
  }, [deferred, hidden, preferencesReady, quiet, userId]);

  useEffect(() => {
    if (expanded) {
      panelRef.current?.querySelector<HTMLElement>("button:not([disabled]), input:not([disabled])")?.focus();
      return;
    }
    if (restoreLauncherFocusRef.current) {
      launcherRef.current?.focus();
      restoreLauncherFocusRef.current = false;
    }
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      restoreLauncherFocusRef.current = true;
      setExpanded(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [expanded]);

  useEffect(() => {
    if (deferred && restoreDeferredFocusRef.current) {
      deferredCompanionRef.current?.focus();
      restoreDeferredFocusRef.current = false;
    }
  }, [deferred]);

  const presenceState = preferencesReady
    ? getCompanionPresenceState({
      hasCompanion: Boolean(companion),
      hasLoaded: stateQuery.isFetched,
      isLoading: stateQuery.isLoading,
      isError: stateQuery.isError,
      deferred,
      hidden,
    })
    : "loading";

  useEffect(() => {
    if (hidden && restoreShowFocusRef.current) {
      showCompanionRef.current?.focus();
      restoreShowFocusRef.current = false;
      return;
    }
    if (!hidden && presenceState === "active" && restoreLauncherFocusRef.current && launcherRef.current) {
      launcherRef.current.focus();
      restoreLauncherFocusRef.current = false;
    }
  }, [hidden, presenceState]);

  const dismissOnboarding = () => {
    restoreDeferredFocusRef.current = true;
    setDeferred(true);
  };

  if (loading || !isAuthenticated || isSensitiveRoute) return null;

  if (presenceState === "hidden") {
    return (
      <div className="pointer-events-none fixed inset-0 z-40" aria-label="Companion hidden in this browser">
        <button ref={showCompanionRef} type="button" onClick={() => { restoreLauncherFocusRef.current = true; setHidden(false); }} className="pointer-events-auto absolute bottom-24 right-4 inline-flex min-h-11 max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-white/15 bg-slate-950/90 px-4 py-2 text-sm font-semibold text-cyan-100 shadow-xl backdrop-blur" aria-label="Show your companion on this browser"><PawPrint className="h-4 w-4" /> Show companion</button>
      </div>
    );
  }

  if (presenceState === "loading") {
    return <div className="fixed bottom-24 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-slate-950/75 shadow-lg" role="status" aria-label="Loading your companion" aria-busy="true"><span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-200/30 border-t-cyan-200" /></div>;
  }

  if (presenceState === "error") {
    return (
      <div className="fixed bottom-24 right-4 z-40 max-w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-rose-200/20 bg-slate-950/95 p-4 text-sm text-slate-100 shadow-xl" role="alert">
        <p className="font-semibold">Your companion could not be loaded.</p>
        <p className="mt-1 text-xs leading-5 text-slate-300">This does not mean you have no companion. Your saved state was not changed.</p>
        <button type="button" onClick={() => void stateQuery.refetch()} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-white/10 px-3 py-2 font-medium hover:bg-white/15"><RefreshCw className="h-4 w-4" /> Try again</button>
      </div>
    );
  }

  if (presenceState === "onboarding") {
    return <CompanionOnboarding onDismiss={dismissOnboarding} onChosen={() => setDeferred(false)} />;
  }

  if (presenceState === "deferred") {
    return (
      <div className="pointer-events-none fixed inset-0 z-40">
        <button ref={deferredCompanionRef} type="button" onClick={() => setDeferred(false)} className="pointer-events-auto absolute bottom-24 right-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-slate-950/90 px-4 py-2 text-sm font-semibold text-cyan-100 shadow-xl backdrop-blur"><PawPrint className="h-4 w-4" /> Choose a companion</button>
      </div>
    );
  }

  if (!companion || !petType || !routeCue) {
    return (
      <div className="fixed bottom-24 right-4 z-40 max-w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-rose-200/20 bg-slate-950/95 p-4 text-sm text-slate-100 shadow-xl" role="alert">
        <p className="font-semibold">We could not display your saved companion.</p>
        <button type="button" onClick={() => void stateQuery.refetch()} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-white/10 px-3 py-2 font-medium hover:bg-white/15"><RefreshCw className="h-4 w-4" /> Refresh state</button>
      </div>
    );
  }

  const appearanceAccent = (() => {
    try {
      const accent = JSON.parse(companion.appearance ?? "{}").accent as string | undefined;
      const classByAccent: Record<string, string> = {
        cyan: "ring-cyan-200/80 shadow-cyan-400/30",
        violet: "ring-violet-200/80 shadow-violet-400/30",
        rose: "ring-rose-200/80 shadow-rose-400/30",
        emerald: "ring-emerald-200/80 shadow-emerald-400/30",
        amber: "ring-amber-200/80 shadow-amber-400/30",
      };
      return accent ? classByAccent[accent] ?? COMPANION_PRESENCE_VISUALS[petType].aura : COMPANION_PRESENCE_VISUALS[petType].aura;
    } catch {
      return COMPANION_PRESENCE_VISUALS[petType].aura;
    }
  })();
  const roaming = companion.roamingEnabled && !reducedMotion && !compactViewport && !expanded && !quiet;
  const launcherPositionClass = expanded
    ? "absolute bottom-4 right-4 max-w-[min(23rem,calc(100vw-2rem))]"
    : roaming
      ? "absolute max-w-[min(23rem,calc(100vw-2rem))] streama-companion-roam"
      : "absolute bottom-24 right-4 max-w-[min(23rem,calc(100vw-2rem))] transition-transform duration-300 ease-out";

  return (
    <div className="pointer-events-none fixed inset-0 z-40" data-route-category={routeCategory}>
      {stateQuery.isError ? (
        <p className="pointer-events-auto fixed bottom-24 right-4 max-w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-amber-200/20 bg-slate-950/95 p-3 text-xs leading-5 text-amber-100 shadow-xl" role="status">We could not refresh your companion. Showing the last saved state.</p>
      ) : null}
      <div className={`pointer-events-auto ${launcherPositionClass}`}>
        {!quiet && !expanded ? (
          <p className="absolute bottom-full right-0 mb-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-white/10 bg-slate-950/90 px-3 py-2 text-xs leading-5 text-slate-200 shadow-lg backdrop-blur" aria-label={`${companion.displayName} in ${routeCue.label}`}>
            <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-200">{routeCue.label}</span>
            {routeCue.message}
          </p>
        ) : null}
        {expanded ? (
          <section ref={panelRef} className="absolute bottom-full right-0 mb-3 w-[min(23rem,calc(100vw-2rem))] max-h-[min(78dvh,calc(100dvh-6rem),42rem)] overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/95 p-4 text-slate-100 shadow-2xl backdrop-blur" aria-label={`${companion.displayName} companion panel`}>
            <div className="flex items-center gap-3">
              <CompanionOrb petType={petType} className={`ring-2 ${appearanceAccent}`} quiet={quiet} />
              <div className="min-w-0"><p className="truncate font-bold">{companion.displayName}</p><p className="text-xs text-cyan-200">{COMPANION_LABELS[petType].label} · {COMPANION_LABELS[petType].skillLabel}</p><p className="mt-1 text-[11px] text-slate-400">{activityLabel}</p></div>
              <button type="button" className="ml-auto min-h-10 min-w-10 rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" onClick={() => { restoreLauncherFocusRef.current = true; setExpanded(false); }} aria-label="Close companion panel"><X className="h-4 w-4" /></button>
            </div>

            <p className="mt-3 text-sm leading-5 text-slate-300">{COMPANION_LABELS[petType].description}</p>
            <div className="mt-3 rounded-xl border border-cyan-200/10 bg-cyan-300/[0.06] p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-200">{routeCue.label}</p>
              <p className="mt-1 text-xs leading-5 text-slate-200">{routeCue.message}</p>
              <p className="mt-2 text-[10px] leading-4 text-slate-400">This cue uses only the page category and your saved companion type; it does not read page content.</p>
            </div>
            <div className="mt-3 rounded-xl border border-violet-200/15 bg-violet-300/[0.06] p-3" aria-label="Unified Streama Assistant controls">
              <div className="flex items-start gap-2"><BrainCircuit className="mt-0.5 h-4 w-4 shrink-0 text-violet-200" /><div><p className="text-xs font-semibold text-violet-100">Streama Assistant + {companion.displayName}</p><p className="mt-1 text-[10px] leading-4 text-violet-100/80">One conversation, two independent roles: your pet keeps its identity and skill growth; the optional Assistant adds account-owned interface guidance.</p></div></div>
              {assistantStateQuery.isError ? <p className="mt-2 text-xs leading-5 text-amber-100">Assistant settings are unavailable right now. Your pet companion remains available.</p> : !assistantState?.enabled ? <button type="button" disabled={assistantSettingsMutation.isPending} onClick={() => assistantSettingsMutation.mutate({ enabled: true, learningEnabled: false })} className="mt-3 min-h-10 rounded-lg bg-violet-200 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-violet-100 disabled:opacity-60">{assistantSettingsMutation.isPending ? "Enabling…" : "Enable Assistant for this conversation"}</button> : <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => assistantSettingsMutation.mutate({ learningEnabled: !assistantState.learningEnabled })} disabled={assistantSettingsMutation.isPending} className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${assistantState.learningEnabled ? "bg-emerald-300 text-slate-950" : "bg-slate-800 text-slate-200"}`}>{assistantState.learningEnabled ? "Learning on" : "Learning off"}</button><button type="button" onClick={() => assistantSettingsMutation.mutate({ enabled: false })} disabled={assistantSettingsMutation.isPending} className="rounded-lg bg-rose-300/15 px-2.5 py-1.5 text-[11px] font-semibold text-rose-100">Disable Assistant</button><button type="button" onClick={() => assistantClearMutation.mutate()} disabled={assistantClearMutation.isPending} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200"><Trash2 className="h-3 w-3" />{assistantClearMutation.isPending ? "Clearing…" : "Clear memory"}</button></div>}
            </div>
            {liveFeedback ? <p className="mt-3 rounded-lg bg-emerald-300/10 px-3 py-2 text-xs leading-5 text-emerald-100" role="status">{liveFeedback}</p> : null}
            {evolution ? <p className="mt-3 rounded-lg bg-amber-300/10 px-3 py-2 text-xs leading-5 text-amber-100">{evolution.current.label} stage · {evolution.next ? `${evolution.next.minLevel - companion.level} level${evolution.next.minLevel - companion.level === 1 ? "" : "s"} to ${evolution.next.label}` : "Highest evolution reached"}</p> : null}

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" disabled={interactMutation.isPending} onClick={() => interactMutation.mutate({ interactionType: "pet", route: routeCategory })} className="min-h-11 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/15 disabled:opacity-60">Give a pat</button>
              <button type="button" disabled={guideMutation.isPending} onClick={() => guideMutation.mutate({ routeCategory })} className="min-h-11 rounded-lg bg-violet-300/15 px-3 py-2 text-sm font-medium text-violet-100 hover:bg-violet-300/25 disabled:opacity-60">{guideMutation.isPending ? "Thinking…" : "Skill guide"}</button>
              <button type="button" disabled={roamMutation.isPending} onClick={() => roamMutation.mutate({ roamingEnabled: !companion.roamingEnabled })} className="min-h-11 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/15 disabled:opacity-60">{roamMutation.isPending ? "Saving…" : companion.roamingEnabled ? "Stop roaming" : "Start roaming"}</button>
              <button type="button" onClick={() => { setQuiet(value => { const next = !value; writePreference(userId!, "quiet", next); return next; }); setLiveFeedback(null); }} aria-pressed={quiet} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/15"><VolumeX className="h-4 w-4" />{quiet ? "Quiet on" : "Quiet mode"}</button>
              <button type="button" onClick={() => { restoreShowFocusRef.current = true; setExpanded(false); setHidden(true); writePreference(userId!, "hidden", true); }} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/10"><EyeOff className="h-4 w-4" /> Hide in this browser</button>
            </div>

            <p className="mt-2 text-[11px] leading-4 text-slate-400">Quiet mode pauses ambient motion and route cues; your saved roaming choice is unchanged. Quiet and hide are saved only in this browser.</p>

            <form className="mt-3 flex gap-2" onSubmit={event => { event.preventDefault(); const prompt = message.trim() || undefined; askMutation.mutate({ message: prompt }); if (assistantState?.enabled) assistantAskMutation.mutate({ message: prompt, routeCategory: assistantRouteCategory }); else setLiveFeedback("Your pet can answer now. Enable Streama Assistant above to add interface guidance to this conversation."); }}>
              <label className="sr-only" htmlFor="companion-message">Ask your unified companion</label>
              <input id="companion-message" value={message} onChange={event => setMessage(event.target.value)} placeholder={`Ask ${companion.displayName} + Streama Assistant…`} maxLength={500} className="min-w-0 flex-1 rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-300" />
              <button type="submit" disabled={askMutation.isPending || assistantAskMutation.isPending} className="min-h-10 min-w-10 rounded-lg bg-cyan-300 px-3 text-slate-950 disabled:opacity-60" aria-label="Ask unified companion"><Send className="h-4 w-4" /></button>
            </form>
            {guidance ? (
              <div className="mt-3 rounded-lg bg-violet-300/10 p-3 text-sm leading-5 text-violet-50">
                <p>{guidance.guidance}</p>
                <button type="button" onClick={() => { navigate(guidance.destination.path); setExpanded(false); }} className="mt-3 min-h-11 rounded-lg bg-violet-200 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-violet-100">{guidance.destination.label}</button>
                <p className="mt-2 text-xs text-violet-100">Only opens after you choose it.</p>
              </div>
            ) : null}
            {reply ? <p className="mt-3 rounded-lg bg-cyan-300/10 p-3 text-sm leading-5 text-cyan-50" role="status">{reply}</p> : null}
            {assistantReply ? <div className="mt-3 rounded-lg bg-violet-300/10 p-3 text-sm leading-5 text-violet-50" role="status"><div className="flex items-center gap-2 text-xs font-semibold text-violet-100"><BrainCircuit className="h-3.5 w-3.5" /> Streama Assistant guidance</div><p className="mt-2">{assistantReply.guidance}</p><button type="button" onClick={() => { navigate(assistantReply.destination.path); setExpanded(false); }} className="mt-3 min-h-11 rounded-lg bg-violet-200 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-violet-100">{assistantReply.destination.label}</button><p className="mt-2 text-xs text-violet-100">Only opens after you choose it.</p><div className="mt-3 flex gap-2"><button type="button" onClick={() => assistantFeedbackMutation.mutate({ signal: "helpful", routeCategory: assistantRouteCategory })} disabled={assistantFeedbackMutation.isPending || !assistantState?.learningEnabled} className="rounded-md bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 disabled:opacity-50">Helpful</button><button type="button" onClick={() => assistantFeedbackMutation.mutate({ signal: "not_helpful", routeCategory: assistantRouteCategory })} disabled={assistantFeedbackMutation.isPending || !assistantState?.learningEnabled} className="rounded-md bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 disabled:opacity-50">Not helpful</button></div></div> : null}
          </section>
        ) : null}

        <button ref={launcherRef} type="button" onClick={() => setExpanded(value => !value)} className={`group flex min-h-14 max-w-full items-center gap-3 rounded-full border border-white/15 bg-slate-950/90 py-2 pl-2 pr-4 text-left text-white shadow-xl backdrop-blur transition hover:border-cyan-300/80 ${companion.roamingEnabled && !reducedMotion && !compactViewport && !expanded && !quiet ? "animate-[pulse_4s_ease-in-out_infinite]" : ""}`} aria-expanded={expanded} aria-label={`Open ${companion.displayName} companion`}>
          <CompanionOrb petType={petType} className={`h-11 w-11 scale-90 ring-2 ${appearanceAccent}`} quiet={quiet} />
          <span className="min-w-0"><strong className="block truncate text-sm">{companion.displayName}</strong><span className="block truncate text-xs text-cyan-200">{COMPANION_LABELS[petType].skillLabel}</span></span>
          <MessageCircle className="h-4 w-4 text-cyan-200" />
        </button>
      </div>
    </div>
  );
}
