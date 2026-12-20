/*
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * Proprietary and confidential. Licensing inquiries: zlafont95@gmail.com
 */
import React, { createContext, useContext, useState, useEffect } from 'react';

export type PetHabitat = 'earth' | 'air' | 'water';

export interface PetGearItem {
  id: string;
  name: string;
  slot: 'head' | 'body' | 'eyewear' | 'aura' | 'enchantment';
  visualId: string;
  color: string;
  atkBonus: number;
  defBonus: number;
  spdBonus: number;
  iqBonus: number;
  price: number;
}

export interface PetState {
  id: string;
  name: string;
  species: 'CyberFox' | 'NebulaDragon' | 'PixelGolem';
  habitat: PetHabitat;
  level: number;
  xp: number;
  coins: number;
  streamPoints: number;
  stats: {
    attack: number;
    defense: number;
    speed: number;
    iq: number;
  };
  equipped: {
    head?: PetGearItem | null;
    body?: PetGearItem | null;
    eyewear?: PetGearItem | null;
    aura?: PetGearItem | null;
    enchantment?: PetGearItem | null;
  };
  inventory: PetGearItem[];
  memories: string[];
  personality: string;
}

interface PetContextType {
  pet: PetState;
  setHabitat: (habitat: PetHabitat) => void;
  equipItem: (item: PetGearItem) => void;
  unequipSlot: (slot: PetGearItem['slot']) => void;
  applyPowerUpgrade: (stat: keyof PetState['stats'], amount: number, cost: number) => boolean;
  buyAndEquipItem: (item: PetGearItem) => boolean;
  addMemory: (memory: string) => void;
  totalStats: PetState['stats'];
  earnStreamPoints: (amount: number, reason?: string) => void;
  spendStreamPoints: (amount: number, reason?: string) => boolean;
}

const DEFAULT_PET: PetState = {
  id: 'pet-001',
  name: 'Byte',
  species: 'CyberFox',
  habitat: 'earth',
  level: 1,
  xp: 0,
  coins: 500,
  streamPoints: 500,
  stats: { attack: 18, defense: 14, speed: 22, iq: 25 },
  equipped: {},
  inventory: [],
  memories: ['Loves exploring Streama', 'Ready to battle in the Arena'],
  personality: 'Playful, street-smart cyber companion who loves memes and battles.',
};

const PetContext = createContext<PetContextType | null>(null);

export const PetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pet, setPet] = useState<PetState>(() => {
    const saved = localStorage.getItem('streama_active_pet_v1');
    if (!saved) return DEFAULT_PET;
    const parsed = JSON.parse(saved);
    return { ...DEFAULT_PET, ...parsed };
  });

  useEffect(() => {
    localStorage.setItem('streama_active_pet_v1', JSON.stringify(pet));
    fetch('/api/pet/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pet),
    }).catch(() => {});
  }, [pet]);

  const setHabitat = (habitat: PetHabitat) => {
    setPet((prev) => ({
      ...prev,
      habitat,
      memories: [...prev.memories.slice(-9), `Entered ${habitat.toUpperCase()} environment`],
    }));
  };

  const equipItem = (item: PetGearItem) => {
    setPet((prev) => ({
      ...prev,
      equipped: { ...prev.equipped, [item.slot]: item },
      memories: [...prev.memories.slice(-9), `Equipped ${item.name} (${item.slot})`],
    }));
  };

  const unequipSlot = (slot: PetGearItem['slot']) => {
    setPet((prev) => ({
      ...prev,
      equipped: { ...prev.equipped, [slot]: null },
    }));
  };

  const buyAndEquipItem = (item: PetGearItem) => {
    if (pet.coins < item.price) return false;
    setPet((prev) => ({
      ...prev,
      coins: prev.coins - item.price,
      inventory: [...prev.inventory, item],
      equipped: { ...prev.equipped, [item.slot]: item },
      memories: [...prev.memories.slice(-9), `Bought and equipped ${item.name}`],
    }));
    return true;
  };

  const applyPowerUpgrade = (stat: keyof PetState['stats'], amount: number, cost: number) => {
    if (pet.coins < cost) return false;
    setPet((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      level: prev.level + 1,
      stats: { ...prev.stats, [stat]: prev.stats[stat] + amount },
      memories: [...prev.memories.slice(-9), `Upgraded ${stat.toUpperCase()} by +${amount}`],
    }));
    return true;
  };

  const addMemory = (memory: string) => {
    setPet((prev) => ({
      ...prev,
      memories: [...prev.memories.slice(-9), memory],
    }));
  };

  const earnStreamPoints = (amount: number, reason?: string) => {
    setPet((prev) => ({
      ...prev,
      streamPoints: (prev.streamPoints ?? 0) + amount,
      memories: reason ? [...prev.memories.slice(-9), reason] : prev.memories,
    }));
  };

  const spendStreamPoints = (amount: number, reason?: string) => {
    if ((pet.streamPoints ?? 0) < amount) return false;
    setPet((prev) => ({
      ...prev,
      streamPoints: (prev.streamPoints ?? 0) - amount,
      memories: reason ? [...prev.memories.slice(-9), reason] : prev.memories,
    }));
    return true;
  };

  const equippedList = Object.values(pet.equipped).filter(Boolean) as PetGearItem[];
  const totalStats = {
    attack: pet.stats.attack + equippedList.reduce((acc, i) => acc + i.atkBonus, 0),
    defense: pet.stats.defense + equippedList.reduce((acc, i) => acc + i.defBonus, 0),
    speed: pet.stats.speed + equippedList.reduce((acc, i) => acc + i.spdBonus, 0),
    iq: pet.stats.iq + equippedList.reduce((acc, i) => acc + i.iqBonus, 0),
  };

  return (
    <PetContext.Provider
      value={{ pet, setHabitat, equipItem, unequipSlot, applyPowerUpgrade, buyAndEquipItem, addMemory, totalStats, earnStreamPoints, spendStreamPoints }}
    >
      {children}
    </PetContext.Provider>
  );
};

export const usePet = () => {
  const ctx = useContext(PetContext);
  if (!ctx) throw new Error('usePet must be used inside PetProvider');
  return ctx;
};
