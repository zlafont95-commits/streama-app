/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * This Streama source code may not be copied, distributed, modified, or used
 * without Zachary Lafontaine's prior written permission and a signed license.
 */

import { trpc } from "@/lib/trpc";
import { COMPANION_GROWTH_GOALS, COMPANION_LABELS, COMPANION_TYPES, getCompanionEvolution, type CompanionType } from "@shared/companion";
import { Pet3DRenderer } from "@/components/Pet3DRenderer";
import { PetCard } from "@/components/PetCard";
import { Bot, History, PawPrint, ShieldCheck, Sparkles, Wand2 } from "lucide-react";
import { useEffect, useState } from "react";

const AVATARS: Record<CompanionType, string> = {
  lumina: "/manus-storage/streama-companion-lumina_e0d3436d.png",
  rhythmix: "/manus-storage/streama-companion-rhythmix_de1e881c.png",
  sonicwing: "/manus-storage/streama-companion-sonicwing_9e21188d.png",
  harmonia: "/manus-storage/streama-companion-harmonia_ae7e235c.png",
  echoform: "/manus-storage/streama-companion-echoform_9d91abb8.png",
};

const AURA_CLASSES = {
  cyan: "ring-cyan-200/80 shadow-cyan-400/30",
  violet: "ring-violet-200/80 shadow-violet-400/30",
  rose: "ring-rose-200/80 shadow-rose-400/30",
  emerald: "ring-emerald-200/80 shadow-emerald-400/30",
  amber: "ring-amber-200/80 shadow-amber-400/30",
} as const;

function titleForActivity(interactionType: string) {
  return interactionType.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}

export default function CompanionDashboard() {
  const utils = trpc.useUtils();
  const stateQuery = trpc.companion.getState.useQuery(undefined, { retry: false });
  const [selectedPet, setSelectedPet] = useState<CompanionType>("lumina");
  const [displayName, setDisplayName] = useState(COMPANION_LABELS.lumina.label);
  const [accent, setAccent] = useState<"cyan" | "violet" | "rose" | "emerald" | "amber">("cyan");
  const [guidance, setGuidance] = useState<string | null>(null);
  const roamingMutation = trpc.companion.setRoaming.useMutation({
    onSuccess: () => void utils.companion.getState.invalidate(),
  });
  const profileMutation = trpc.companion.updateProfile.useMutation({
    onSuccess: () => void utils.companion.getState.invalidate(),
  });
  const guideMutation = trpc.companion.guide.useMutation({ onSuccess: result => setGuidance(result.guidance) });
  const selectMutation = trpc.companion.select.useMutation({ onSuccess: () => void utils.companion.getState.invalidate() });
  const companion = stateQuery.data?.companion;
  const petType = companion?.petType as CompanionType | undefined;

  useEffect(() => {
    if (!companion || !petType) return;
    setSelectedPet(petType);
    setDisplayName(companion.displayName);
    try {
      const savedAppearance = companion.appearance ? JSON.parse(companion.appearance) : null;
      if (["cyan", "violet", "rose", "emerald", "amber"].includes(savedAppearance?.accent)) setAccent(savedAppearance.accent);
    } catch {
      setAccent("cyan");
    }
  }, [companion?.appearance, companion?.displayName, petType]);

  if (stateQuery.isLoading) {
    return <section className="mx-auto max-w-6xl py-16 text-center text-white/70">Loading your companion journey…</section>;
  }

  if (stateQuery.error) {
    return <section className="mx-auto max-w-5xl py-16 text-center text-white"><PawPrint className="mx-auto mb-4 h-12 w-12 text-rose-300" /><h1 className="text-3xl font-bold">We could not load your companion state.</h1><p className="mx-auto mt-3 max-w-2xl text-white/70">Your companion setup could not be checked. Please try again later; this is not the same as having no companion.</p></section>;
  }

  if (!companion) {
    return <section className="mx-auto max-w-5xl py-10 text-white sm:py-16"><header className="mx-auto max-w-3xl text-center"><PawPrint className="mx-auto mb-4 h-12 w-12 text-cyan-300" /><h1 className="text-3xl font-bold">Choose your AI companion.</h1><p className="mx-auto mt-3 max-w-2xl text-white/70">Your companion will appear here and in the optional roaming overlay across Streama. Choose a pet and name it now; you can later adjust its appearance and roaming preference from this dashboard.</p></header><div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{COMPANION_TYPES.map(type => { const item = COMPANION_LABELS[type]; const isSelected = type === selectedPet; return <button key={type} type="button" onClick={() => { setSelectedPet(type); setDisplayName(item.label); }} aria-pressed={isSelected} className={`rounded-2xl border p-4 text-left transition ${isSelected ? "border-cyan-300 bg-cyan-400/10" : "border-white/10 bg-white/[0.03] hover:border-white/30"}`}><img src={AVATARS[type]} alt="" className="h-16 w-16 object-contain" /><strong className="mt-4 block text-base">{item.label}</strong><span className="mt-1 block text-xs font-medium text-cyan-200">{item.skillLabel}</span><span className="mt-3 block text-xs leading-5 text-slate-300">{item.description}</span></button>; })}</div><div className="mx-auto mt-7 max-w-2xl rounded-3xl border border-cyan-300/20 bg-slate-950/70 p-5 sm:p-6"><label className="block text-sm font-medium text-white/80">Companion name<input value={displayName} onChange={event => setDisplayName(event.target.value.slice(0, 64))} maxLength={64} className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-white outline-none focus:ring-2 focus:ring-cyan-300" /></label><button type="button" disabled={!displayName.trim() || selectMutation.isPending} onClick={() => selectMutation.mutate({ petType: selectedPet, displayName: displayName.trim() })} className="mt-5 inline-flex rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60">{selectMutation.isPending ? "Choosing…" : `Choose ${displayName || COMPANION_LABELS[selectedPet].label}`}</button>{selectMutation.error ? <p className="mt-3 text-sm text-rose-300">We could not save your companion. Please try again.</p> : null}</div></section>;
  }

  const activePetType = companion.petType as CompanionType;
  const definition = COMPANION_LABELS[activePetType];
  const auraClass = AURA_CLASSES[accent];
  const evolution = getCompanionEvolution(companion.level);
  const growthGoal = COMPANION_GROWTH_GOALS[activePetType];
  const levelProgress = companion.experience % 60;
  const skills = stateQuery.data?.skills ?? [];
  const activity = stateQuery.data?.recentActivity ?? [];

  return <section className="mx-auto max-w-6xl space-y-6 pb-12 text-white">
    <header className="overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/50 p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5"><div className={`grid h-24 w-24 place-items-center overflow-hidden rounded-[42%_58%_52%_48%/55%_45%_55%_45%] bg-cyan-300/10 ring-2 shadow-lg ${auraClass}`}><img src={AVATARS[activePetType]} alt={`${companion.displayName} companion avatar`} className="h-full w-full object-contain" /></div><div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200"><Sparkles className="h-4 w-4" /> Streama companion</p><h1 className="mt-1 text-3xl font-bold">{companion.displayName}</h1><p className="mt-1 text-sm text-cyan-100">{definition.label} · {definition.skillLabel}</p><p className="mt-2 inline-flex rounded-full bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-100">{evolution.current.label} evolution</p></div></div>
        <button type="button" onClick={() => roamingMutation.mutate({ roamingEnabled: !companion.roamingEnabled })} disabled={roamingMutation.isPending} className="rounded-xl border border-cyan-200/30 bg-white/5 px-4 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-200/10 disabled:opacity-60">{companion.roamingEnabled ? "Stop roaming" : "Start roaming"}</button>
      </div>
      <p className="mt-6 max-w-3xl text-sm leading-6 text-slate-200">{definition.description} Skills grow only from meaningful Streama activity; your companion’s suggestions are optional and you remain in control.</p>
    </header>

    <section className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]" aria-label="Companion visual stage">
      <Pet3DRenderer
        petType={activePetType}
        petName={companion.displayName}
        animation={companion.level > 1 && companion.experience % 60 === 0 ? "evolve" : "idle"}
        className="min-h-72"
      />
      <PetCard
        compact
        pet={{
          id: companion.id,
          petType: activePetType,
          displayName: companion.displayName,
          level: companion.level,
          experience: companion.experience,
        }}
        className="h-fit"
      />
    </section>

    <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
      <section className="rounded-3xl border border-white/10 bg-slate-950/60 p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-white/60">Growth</p><h2 className="text-2xl font-bold">Level {companion.level}</h2></div><span className="rounded-full bg-cyan-300/10 px-3 py-1 text-sm font-semibold text-cyan-200">{companion.experience} XP</span></div><div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400" style={{ width: `${Math.max(4, (levelProgress / 60) * 100)}%` }} /></div><p className="mt-3 text-sm text-white/60">{60 - levelProgress} XP to the next level · Affinity {companion.affinity}/100</p><p className="mt-2 text-sm text-amber-100">{evolution.next ? `${evolution.next.minLevel - companion.level} level${evolution.next.minLevel - companion.level === 1 ? "" : "s"} to ${evolution.next.label} evolution` : "Highest evolution milestone reached"}</p><div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-white/[0.04] p-4"><Wand2 className="h-5 w-5 text-violet-300" /><p className="mt-3 text-sm font-semibold">Active skill</p><p className="mt-1 text-sm text-white/65">{definition.skillLabel}</p></div><div className="rounded-2xl bg-white/[0.04] p-4"><Bot className="h-5 w-5 text-cyan-300" /><p className="mt-3 text-sm font-semibold">AI assistance</p><p className="mt-1 text-sm text-white/65">Ask for an optional, purpose-bound suggestion from the roaming companion panel.</p></div></div><button type="button" disabled={guideMutation.isPending} onClick={() => guideMutation.mutate({ routeCategory: "general" })} className="mt-5 rounded-xl bg-violet-300/15 px-4 py-2.5 text-sm font-semibold text-violet-100 transition hover:bg-violet-300/25 disabled:opacity-60">{guideMutation.isPending ? "Thinking…" : `Ask ${companion.displayName} for a skill guide`}</button>{guidance ? <p className="mt-3 rounded-xl bg-violet-300/10 p-4 text-sm leading-6 text-violet-50">{guidance}</p> : null}</section>
      <section className="rounded-3xl border border-white/10 bg-slate-950/60 p-6"><div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-300" /><h2 className="text-lg font-bold">Skill progress</h2></div><div className="mt-5 space-y-3">{skills.length ? skills.map(skill => <div key={skill.id} className="rounded-2xl bg-white/[0.04] p-4"><div className="flex items-center justify-between gap-3"><span className="font-medium capitalize">{skill.skill.replaceAll("_", " ")}</span><span className="text-sm text-cyan-200">Level {skill.level}</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-cyan-300" style={{ width: `${Math.max(4, (skill.experience % 60) / 60 * 100)}%` }} /></div><p className="mt-2 text-xs text-white/55">{skill.experience} skill XP · {skill.unlocked ? "Unlocked" : "Locked"}</p></div>) : <p className="text-sm text-white/60">Your chosen companion unlocks its first skill when you choose it.</p>}</div><div className="mt-5 rounded-2xl border border-amber-200/15 bg-amber-300/5 p-4"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-100">Optional growth goal</p><h3 className="mt-2 font-semibold">{growthGoal.title}</h3><p className="mt-2 text-sm leading-6 text-white/65">{growthGoal.description}</p><a href={growthGoal.href} className="mt-4 inline-flex rounded-xl bg-amber-200 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-100">{growthGoal.actionLabel}</a></div></section>
    </div>

    <section className="rounded-3xl border border-white/10 bg-slate-950/60 p-6"><div className="flex items-center gap-2"><PawPrint className="h-5 w-5 text-cyan-300" /><h2 className="text-lg font-bold">Make your companion yours</h2></div><p className="mt-2 max-w-3xl text-sm text-white/60">Switching companions preserves your earned history and unlocks the new companion’s distinct skill track. Changing appearance only updates your own profile.</p><div className="mt-5 grid gap-4 md:grid-cols-3"><label className="text-sm font-medium text-white/80">Companion<select value={selectedPet} onChange={event => setSelectedPet(event.target.value as CompanionType)} className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-white outline-none focus:ring-2 focus:ring-cyan-300">{Object.entries(COMPANION_LABELS).map(([type, item]) => <option key={type} value={type}>{item.label} · {item.skillLabel}</option>)}</select></label><label className="text-sm font-medium text-white/80">Display name<input value={displayName} onChange={event => setDisplayName(event.target.value.slice(0, 64))} maxLength={64} className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-white outline-none focus:ring-2 focus:ring-cyan-300" /></label><label className="text-sm font-medium text-white/80">Aura<select value={accent} onChange={event => setAccent(event.target.value as typeof accent)} className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-white outline-none focus:ring-2 focus:ring-cyan-300"><option value="cyan">Cyan</option><option value="violet">Violet</option><option value="rose">Rose</option><option value="emerald">Emerald</option><option value="amber">Amber</option></select></label></div><button type="button" disabled={!displayName.trim() || profileMutation.isPending} onClick={() => profileMutation.mutate({ petType: selectedPet, displayName: displayName.trim(), appearance: { accent } })} className="mt-5 rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60">{profileMutation.isPending ? "Saving…" : "Save companion preferences"}</button>{profileMutation.error ? <p className="mt-3 text-sm text-rose-300">We could not update your companion preferences. Please try again.</p> : null}</section>

    <section className="rounded-3xl border border-white/10 bg-slate-950/60 p-6"><div className="flex items-center gap-2"><History className="h-5 w-5 text-cyan-300" /><h2 className="text-lg font-bold">Recent companion activity</h2></div><div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{activity.length ? activity.map(item => <article key={item.id} className="rounded-2xl bg-white/[0.04] p-4"><p className="font-medium">{titleForActivity(item.interactionType)}</p><p className="mt-1 text-sm text-cyan-100">+{item.experienceEarned} XP</p><p className="mt-2 text-xs text-white/50">{new Date(item.createdAt).toLocaleString()}</p></article>) : <p className="text-sm text-white/60">Your companion’s meaningful Streama moments will appear here.</p>}</div></section>
  </section>;
}
