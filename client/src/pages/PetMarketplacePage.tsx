/*
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * Proprietary and confidential. Licensing inquiries: zlafont95@gmail.com
 */
import React, { useState } from 'react';
import { usePet, PetGearItem } from '../context/PetContext';

const CATALOG: PetGearItem[] = [
  { id: 'head-crown', name: 'Solar Sovereign Crown', slot: 'head', visualId: 'crown', color: '#f59e0b', atkBonus: 5, defBonus: 5, spdBonus: 2, iqBonus: 8, price: 120 },
  { id: 'head-ninja', name: 'Shadow Shinobi Hood', slot: 'head', visualId: 'hood', color: '#1e293b', atkBonus: 8, defBonus: 2, spdBonus: 10, iqBonus: 4, price: 95 },
  { id: 'body-cyber', name: 'Neon Cyber Jacket', slot: 'body', visualId: 'jacket', color: '#06b6d4', atkBonus: 6, defBonus: 12, spdBonus: 6, iqBonus: 5, price: 110 },
  { id: 'body-dragon', name: 'Obsidian Dragon Plate', slot: 'body', visualId: 'plate', color: '#dc2626', atkBonus: 14, defBonus: 16, spdBonus: -2, iqBonus: 2, price: 160 },
  { id: 'eye-visor', name: 'Overclock Tactical Visor', slot: 'eyewear', visualId: 'visor', color: '#22d3ee', atkBonus: 7, defBonus: 2, spdBonus: 5, iqBonus: 14, price: 85 },
  { id: 'eye-shades', name: 'Thug Life Meme Shades', slot: 'eyewear', visualId: 'shades', color: '#0f172a', atkBonus: 10, defBonus: 4, spdBonus: 8, iqBonus: 6, price: 75 },
  { id: 'aura-void', name: 'Void Rift Aura', slot: 'aura', visualId: 'void', color: '#a855f7', atkBonus: 12, defBonus: 8, spdBonus: 10, iqBonus: 10, price: 150 },
  { id: 'ench-inferno', name: 'Inferno Soul Enchantment', slot: 'enchantment', visualId: 'inferno', color: '#f97316', atkBonus: 20, defBonus: 5, spdBonus: 8, iqBonus: 5, price: 200 },
  { id: 'ench-quantum', name: 'Quantum Mind Enchantment', slot: 'enchantment', visualId: 'quantum', color: '#38bdf8', atkBonus: 10, defBonus: 10, spdBonus: 12, iqBonus: 25, price: 220 },
];

const UPGRADE_CORES = [
  { id: 'upg-atk', label: '+10 Permanent Attack Core', stat: 'attack' as const, amount: 10, cost: 80, badge: '⚔️ ATK' },
  { id: 'upg-def', label: '+10 Permanent Armor Core', stat: 'defense' as const, amount: 10, cost: 80, badge: '🛡️ DEF' },
  { id: 'upg-spd', label: '+10 Hyper Speed Core', stat: 'speed' as const, amount: 10, cost: 80, badge: '⚡ SPD' },
  { id: 'upg-iq', label: '+15 Neural AI Memory Core', stat: 'iq' as const, amount: 15, cost: 100, badge: '🧠 AI IQ' },
];

export default function PetMarketplacePage() {
  const { pet, totalStats, buyAndEquipItem, equipItem, unequipSlot, applyPowerUpgrade } = usePet();
  const [activeTab, setActiveTab] = useState<'all' | 'head' | 'body' | 'eyewear' | 'aura' | 'enchantment'>('all');
  const [statusMsg, setStatusMsg] = useState<string>('');

  const ownedIds = new Set(pet.inventory.map((i) => i.id));
  const filteredItems = activeTab === 'all' ? CATALOG : CATALOG.filter((item) => item.slot === activeTab);

  const handleBuyOrEquip = (item: PetGearItem) => {
    if (ownedIds.has(item.id)) {
      equipItem(item);
      setStatusMsg(`Equipped ${item.name}! Watch ${pet.name} roam with it.`);
      return;
    }
    if (buyAndEquipItem(item)) {
      setStatusMsg(`Purchased & equipped ${item.name}! Saved to ${pet.name}.`);
    } else {
      setStatusMsg('Not enough Streama Coins for this item!');
    }
  };

  const handleUpgrade = (stat: 'attack' | 'defense' | 'speed' | 'iq', amount: number, cost: number, label: string) => {
    if (applyPowerUpgrade(stat, amount, cost)) {
      setStatusMsg(`Applied ${label}! ${pet.name} leveled up to Lv.${pet.level + 1}.`);
    } else {
      setStatusMsg('Not enough coins for this Power Core!');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 pb-28">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
              Pet Armory, Cosmetics & Enchantment Forge
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Everything you equip or upgrade persists on {pet.name} while roaming the entire app.
            </p>
          </div>
          <div className="bg-slate-900 border border-amber-500/40 px-4 py-2.5 rounded-xl">
            <span className="text-amber-400 font-bold text-lg">🪙 {pet.coins} Coins</span>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-xl bg-cyan-950/80 border border-cyan-500/50 text-cyan-200 text-sm">{statusMsg}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg text-indigo-300">{pet.name} (Lv.{pet.level})</h2>
              <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300">{pet.species}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-sm">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-xs block">Total Attack</span>
                <span className="text-rose-400 font-bold text-lg">⚔️ {totalStats.attack}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-xs block">Total Defense</span>
                <span className="text-sky-400 font-bold text-lg">🛡️ {totalStats.defense}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-xs block">Total Speed</span>
                <span className="text-emerald-400 font-bold text-lg">⚡ {totalStats.speed}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-xs block">AI Agent IQ</span>
                <span className="text-purple-400 font-bold text-lg">🧠 {totalStats.iq}</span>
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Loadout</p>
              {(['head', 'body', 'eyewear', 'aura', 'enchantment'] as const).map((slot) => {
                const item = pet.equipped[slot];
                return (
                  <div key={slot} className="flex items-center justify-between bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 text-xs">
                    <span className="capitalize text-slate-400">{slot}:</span>
                    {item ? (
                      <div className="flex items-center gap-2">
                        <span className="text-white font-medium">{item.name}</span>
                        <button onClick={() => unequipSlot(slot)} className="text-rose-400 hover:text-rose-300 underline">Remove</button>
                      </div>
                    ) : (
                      <span className="text-slate-600">Empty</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-lg text-amber-300">Permanent Power & Attack Upgrade Cores</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {UPGRADE_CORES.map((core) => (
                <div key={core.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-amber-400">{core.badge}</span>
                    <h3 className="font-semibold text-base mt-1">{core.label}</h3>
                  </div>
                  <button
                    onClick={() => handleUpgrade(core.stat, core.amount, core.cost, core.label)}
                    className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                  >
                    Fuse Core • 🪙 {core.cost}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', 'head', 'body', 'eyewear', 'aura', 'enchantment'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize ${
                  activeTab === tab ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => {
              const isOwned = ownedIds.has(item.id);
              const isEquipped = pet.equipped[item.slot]?.id === item.id;
              return (
                <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-800 text-cyan-300">{item.slot}</span>
                      <span className="w-4 h-4 rounded-full border border-white/30" style={{ backgroundColor: item.color }} />
                    </div>
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <div className="flex flex-wrap gap-2 text-xs text-slate-300">
                      {item.atkBonus !== 0 && <span>⚔️ +{item.atkBonus} ATK</span>}
                      {item.defBonus !== 0 && <span>🛡️ +{item.defBonus} DEF</span>}
                      {item.spdBonus !== 0 && <span>⚡ +{item.spdBonus} SPD</span>}
                      {item.iqBonus !== 0 && <span>🧠 +{item.iqBonus} IQ</span>}
                    </div>
                  </div>
                  <button
                    onClick={() => handleBuyOrEquip(item)}
                    disabled={isEquipped}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs ${
                      isEquipped
                        ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                        : isOwned
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                    }`}
                  >
                    {isEquipped ? '✓ Equipped on Roaming Pet' : isOwned ? 'Equip Now (Owned)' : `Buy & Equip • 🪙 ${item.price}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
