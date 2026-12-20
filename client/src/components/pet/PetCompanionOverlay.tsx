/*
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * Proprietary and confidential. Licensing inquiries: zlafont95@gmail.com
 */
import React, { useState, useEffect } from 'react';
import { usePet, PetHabitat } from '../../context/PetContext';

export const PetCompanionOverlay: React.FC = () => {
  const { pet, setHabitat, totalStats, addMemory } = usePet();
  const [pos, setPos] = useState({ x: 80, y: 520 });
  const [facingLeft, setFacingLeft] = useState(false);
  const [isMoving, setIsMoving] = useState(true);
  const [isTalking, setIsTalking] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [input, setInput] = useState('');
  const [bubble, setBubble] = useState<string>(`Hey! I'm ${pet.name}. Ready to explore!`);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsTalking(true);
    const timer = setTimeout(() => setIsTalking(false), 2400);
    return () => clearTimeout(timer);
  }, [bubble]);

  useEffect(() => {
    const movePet = () => {
      if (chatOpen) {
        setIsMoving(false);
        return;
      }
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nextX = Math.floor(32 + Math.random() * Math.max(120, w - 160));
      let nextY = h - 145;

      if (pet.habitat === 'earth') {
        nextY = h - 135;
      } else if (pet.habitat === 'air') {
        nextY = Math.floor(70 + Math.random() * Math.max(120, h * 0.45));
      } else if (pet.habitat === 'water') {
        nextY = Math.floor(h * 0.48 + Math.random() * Math.max(80, h * 0.32));
      }

      setFacingLeft(nextX < pos.x);
      setIsMoving(true);
      setPos({ x: nextX, y: nextY });
      setTimeout(() => setIsMoving(false), 3100);
    };

    movePet();
    const interval = setInterval(movePet, 4200);
    return () => clearInterval(interval);
  }, [pet.habitat, chatOpen]);

  const sendMessageToPet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setLoading(true);
    addMemory(`User said: ${userMsg}`);

    try {
      const res = await fetch('/api/pet/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          petState: pet,
          totalStats,
          currentRoute: window.location.pathname,
        }),
      });
      const data = await res.json();
      setBubble(data.reply || 'My circuits are buzzing!');
      if (data.learnedFact) addMemory(data.learnedFact);
    } catch {
      setBubble('Connection glitch—still got your back!');
    } finally {
      setLoading(false);
    }
  };

  const auraColor = pet.equipped.aura?.color || 'transparent';
  const enchantColor = pet.equipped.enchantment?.color || 'none';
  const bodyAnimClass =
    pet.habitat === 'air'
      ? 'anim-fly-body'
      : pet.habitat === 'water'
      ? 'anim-swim-body'
      : isMoving
      ? 'anim-walk-body'
      : '';

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pet.habitat === 'earth' && (
        <div className="fixed bottom-0 inset-x-0 h-6 bg-gradient-to-t from-emerald-950/70 via-emerald-800/30 to-transparent border-t border-emerald-500/20" />
      )}
      {pet.habitat === 'air' && (
        <div className="fixed top-0 inset-x-0 h-28 bg-gradient-to-b from-sky-500/15 via-indigo-400/5 to-transparent" />
      )}
      {pet.habitat === 'water' && (
        <div className="fixed bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-cyan-950/45 via-blue-900/20 to-transparent border-t border-cyan-400/20" />
      )}

      <div
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
          transition: 'transform 3.1s cubic-bezier(0.25, 1, 0.5, 1)',
        }}
        className="absolute pointer-events-auto select-none flex flex-col items-center"
      >
        <div
          onClick={() => setChatOpen(!chatOpen)}
          className="mb-1.5 max-w-[230px] px-3 py-1.5 rounded-2xl bg-slate-950/95 border border-cyan-400/50 text-xs text-white shadow-xl cursor-pointer backdrop-blur-md"
        >
          {loading ? 'Thinking...' : bubble}
        </div>

        <div
          onClick={() => setChatOpen(!chatOpen)}
          style={{
            filter:
              enchantColor !== 'none'
                ? `drop-shadow(0 0 12px ${enchantColor})`
                : auraColor !== 'transparent'
                ? `drop-shadow(0 0 10px ${auraColor})`
                : 'none',
          }}
          className={`relative w-28 h-28 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${bodyAnimClass}`}
        >
          {pet.habitat === 'water' && (
            <>
              <span className="anim-bubble absolute -top-1 left-4 w-2.5 h-2.5 rounded-full bg-cyan-300/70 border border-white/60" />
              <span
                style={{ animationDelay: '0.9s' }}
                className="anim-bubble absolute top-3 right-3 w-2 h-2 rounded-full bg-sky-200/70"
              />
            </>
          )}

          <svg
            viewBox="0 0 100 100"
            className={`w-24 h-24 overflow-visible transition-transform ${facingLeft ? '-scale-x-100' : ''}`}
          >
            {pet.habitat === 'air' && (
              <g className="anim-wing">
                <path d="M35,48 Q5,18 14,52 Q26,58 38,54 Z" fill="#38bdf8" opacity="0.85" />
                <path d="M42,46 Q18,10 26,48 Z" fill="#bae6fd" opacity="0.9" />
              </g>
            )}

            {pet.habitat === 'water' && (
              <g>
                <path d="M22,55 Q4,42 10,56 Q4,70 22,60 Z" fill="#06b6d4" />
                <path d="M44,26 Q50,10 58,27 Z" fill="#22d3ee" />
              </g>
            )}

            {pet.habitat === 'earth' && (
              <g>
                <rect x="35" y="68" width="9" height="18" rx="4.5" fill="#4338ca" className={isMoving ? 'anim-leg-a' : ''} />
                <rect x="56" y="68" width="9" height="18" rx="4.5" fill="#4338ca" className={isMoving ? 'anim-leg-b' : ''} />
              </g>
            )}

            {pet.habitat !== 'water' && (
              <path d="M24,62 Q8,52 14,40 Q24,46 28,58 Z" fill="#818cf8" />
            )}

            <ellipse cx="50" cy="54" rx="26" ry="23" fill="#6366f1" />
            <ellipse cx="52" cy="58" rx="18" ry="14" fill="#818cf8" opacity="0.45" />
            <polygon points="30,36 24,14 43,30" fill="#4f46e5" />
            <polygon points="70,36 76,14 57,30" fill="#4f46e5" />

            {pet.equipped.body && (
              <path d="M26,56 Q50,76 74,56 L70,74 Q50,82 30,74 Z" fill={pet.equipped.body.color} />
            )}

            <circle cx="42" cy="48" r="4.5" fill="#ffffff" />
            <circle cx="60" cy="48" r="4.5" fill="#ffffff" />
            <circle cx="43.5" cy="48" r="2" fill="#0f172a" />
            <circle cx="61.5" cy="48" r="2" fill="#0f172a" />

            <ellipse cx="51" cy="61" rx="5" ry="3.5" fill="#fb7185" className={isTalking ? 'anim-talk' : ''} />

            {pet.equipped.eyewear && (
              <rect x="32" y="42" width="38" height="11" rx="3" fill={pet.equipped.eyewear.color} opacity="0.92" />
            )}

            {pet.equipped.head && (
              <polygon points="33,28 50,8 67,28" fill={pet.equipped.head.color} />
            )}
          </svg>

          <span className="absolute bottom-1 right-1 bg-amber-500 text-slate-950 font-extrabold text-[10px] px-1.5 py-0.5 rounded-full shadow">
            Lv.{pet.level}
          </span>
        </div>

        {chatOpen && (
          <div className="mt-2 w-72 p-3.5 rounded-2xl bg-slate-950/95 border border-indigo-500/50 text-white shadow-2xl space-y-2.5 backdrop-blur-md">
            <div className="flex justify-between items-center text-[11px] text-cyan-300">
              <span className="font-bold">
                {pet.name} • ATK {totalStats.attack} | IQ {totalStats.iq}
              </span>
              <button type="button" onClick={() => setChatOpen(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 bg-slate-900 p-1 rounded-xl">
              {([
                { id: 'earth', label: '🌿 Earth' },
                { id: 'air', label: '☁️ Air' },
                { id: 'water', label: '🌊 Water' },
              ] as { id: PetHabitat; label: string }[]).map((env) => (
                <button
                  key={env.id}
                  type="button"
                  onClick={() => {
                    setHabitat(env.id);
                    setBubble(
                      env.id === 'earth'
                        ? 'Paws on the ground—ready to walk!'
                        : env.id === 'air'
                        ? 'Wings deployed—taking to the skies!'
                        : 'Fins out—diving into the deep!'
                    );
                  }}
                  className={`py-1 rounded-lg text-[11px] font-semibold transition ${
                    pet.habitat === env.id ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {env.label}
                </button>
              ))}
            </div>

            <form onSubmit={sendMessageToPet} className="flex gap-1.5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Talk to ${pet.name}...`}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs"
              >
                Send
              </button>
            </form>

          </div>
        )}
      </div>
    </div>
  );
};
