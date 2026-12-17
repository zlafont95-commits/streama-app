import React, { useState } from "react";
import { Shield, Plus, Trash2, Lock, Unlock, UserCheck, MapPin } from "lucide-react";

export interface LoreEntity {
  id: string;
  name: string;
  category: "character" | "world_setting" | "visual_token";
  lockedTraits: string;
  isActive: boolean;
}

interface StoriliLoreVaultProps {
  entities: LoreEntity[];
  onChange: (updated: LoreEntity[]) => void;
}

export default function StoriliLoreVault({ entities, onChange }: StoriliLoreVaultProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<LoreEntity["category"]>("character");
  const [lockedTraits, setLockedTraits] = useState("");

  const handleAdd = () => {
    if (!name.trim() || !lockedTraits.trim()) return;
    const newItem: LoreEntity = {
      id: `lore_${Date.now()}`,
      name: name.trim(),
      category,
      lockedTraits: lockedTraits.trim(),
      isActive: true,
    };
    onChange([...entities, newItem]);
    setName("");
    setLockedTraits("");
  };

  const toggleLock = (id: string) => {
    onChange(
      entities.map((item) =>
        item.id === id ? { ...item, isActive: !item.isActive } : item
      )
    );
  };

  const removeEntity = (id: string) => {
    onChange(entities.filter((item) => item.id !== id));
  };

  return (
    <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
          <Shield className="w-4 h-4" />
          <span>Character & World Lore Vault (Consistency Engine)</span>
        </div>
        <span className="text-[11px] text-zinc-400">
          {entities.filter((e) => e.isActive).length} Active Locks Injected Into Prompts
        </span>
      </div>

      {/* Add New Lore Entry */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as LoreEntity["category"])}
          className="sm:col-span-3 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200"
        >
          <option value="character">Character</option>
          <option value="world_setting">World / Setting</option>
          <option value="visual_token">Style Token</option>
        </select>

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name (e.g., Kaelen Vance)"
          className="sm:col-span-3 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-100"
        />

        <input
          value={lockedTraits}
          onChange={(e) => setLockedTraits(e.target.value)}
          placeholder="Locked appearance/lore (e.g., silver scar, navy trench coat, amber eyes)"
          className="sm:col-span-4 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-100"
        />

        <button
          type="button"
          onClick={handleAdd}
          className="sm:col-span-2 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold flex items-center justify-center gap-1 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Lock Lore</span>
        </button>
      </div>

      {/* Active Lore Cards */}
      {entities.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {entities.map((item) => (
            <div
              key={item.id}
              className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-2 transition ${
                item.isActive
                  ? "bg-zinc-950 border-amber-500/40 text-zinc-100"
                  : "bg-zinc-950/40 border-zinc-800 text-zinc-500"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  {item.category === "character" ? (
                    <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>{item.name}</span>
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                    {item.category.replace("_", " ")}
                  </span>
                </div>
                <p className="text-zinc-400 leading-relaxed">{item.lockedTraits}</p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleLock(item.id)}
                  title={item.isActive ? "Pause Lock" : "Enable Lock"}
                  className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-amber-400"
                >
                  {item.isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => removeEntity(item.id)}
                  title="Remove"
                  className="p-1.5 rounded-lg bg-zinc-900 hover:bg-red-500/20 text-zinc-400 hover:text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-zinc-500">
          No locked characters or settings yet. Add entries above so Milton AI maintains identical descriptions across every act.
        </p>
      )}
    </div>
  );
}
