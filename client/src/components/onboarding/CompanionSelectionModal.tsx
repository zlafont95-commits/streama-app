import React, { useState } from "react";
import { STARTER_COMPANIONS, CompanionArchetype } from "@shared/petCatalog";
import { DetailedCompanionRig } from "../pet/DetailedCompanionRig";

interface Props {
  open: boolean;
  onAdopted: (companion: any) => void;
}

export const CompanionSelectionModal: React.FC<Props> = ({ open, onAdopted }) => {
  const [selected, setSelected] = useState<CompanionArchetype>(STARTER_COMPANIONS[0]);
  const [customName, setCustomName] = useState(STARTER_COMPANIONS[0].name);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSelect = (comp: CompanionArchetype) => {
    setSelected(comp);
    setCustomName(comp.name);
    setError(null);
  };

  const handleAdopt = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/companion/adopt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          archetypeId: selected.id,
          customName: customName.trim() || selected.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.companion) return onAdopted(data.companion);
        throw new Error(data.error || "Could not bind companion");
      }
      onAdopted(data.companion);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-xl p-4">
      <div className="streama-glass-panel w-full max-w-3xl rounded-3xl p-6 md:p-8 text-slate-100 space-y-6">
        <div className="text-center space-y-1">
          <span className="text-xs uppercase tracking-widest text-cyan-400 font-semibold">
            Account Soul-Link • 1 Agent Companion Per Account
          </span>
          <h2 className="text-2xl md:text-3xl font-bold">Choose Your Streama Companion</h2>
          <p className="text-sm text-slate-400">Powered by Agent Milton • Isolated LiveKit Room</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {STARTER_COMPANIONS.map((comp) => {
            const active = comp.id === selected.id;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => handleSelect(comp)}
                className={`streama-nav-pill p-3 flex flex-col items-center text-center border ${
                  active ? "border-cyan-400/70 bg-white/10 shadow-lg" : "border-white/10 bg-white/[0.02]"
                }`}
              >
                <DetailedCompanionRig archetypeId={comp.id} mood="playful" size={72} />
                <span className="mt-2 text-xs font-bold text-white">{comp.name}</span>
                <span className="text-[10px] text-slate-400 uppercase">{comp.habitat}</span>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 flex flex-col sm:flex-row items-center gap-6">
          <DetailedCompanionRig archetypeId={selected.id} mood="hyped" isSpeaking size={132} />
          <div className="flex-1 space-y-3 text-center sm:text-left">
            <div>
              <h3 className="text-lg font-bold text-white">{selected.title}</h3>
              <p className="text-xs text-cyan-300 uppercase">{selected.habitat} • Voice: {selected.voiceId}</p>
            </div>
            <p className="text-sm text-slate-300">{selected.description}</p>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <input
                type="text"
                maxLength={28}
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Name your companion..."
                className="flex-1 rounded-xl bg-slate-900/80 border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
              <button type="button" disabled={submitting} onClick={handleAdopt} className="streama-shine-btn px-6 py-2.5 text-sm">
                {submitting ? "Binding Room..." : `Bind ${customName || selected.name}`}
              </button>
            </div>
            {error && <p className="text-xs text-rose-400">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
