import React, { useEffect, useState } from "react";
import { getArchetypeById, UserMood } from "@shared/petCatalog";

interface DetailedCompanionRigProps {
  archetypeId: string;
  mood?: UserMood;
  isSpeaking?: boolean;
  size?: number;
  equippedLoadout?: Record<string, string>;
}

export const DetailedCompanionRig: React.FC<DetailedCompanionRigProps> = ({
  archetypeId,
  mood = "calm",
  isSpeaking = false,
  size = 128,
  equippedLoadout = {},
}) => {
  const arch = getArchetypeById(archetypeId);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 160);
    }, 3600 + Math.random() * 1800);
    return () => clearInterval(interval);
  }, []);

  const eyeScaleY = blink ? 0.08 : mood === "cozy" || mood === "calm" ? 0.85 : 1;
  const mouthOpen = isSpeaking ? 5 : mood === "hyped" || mood === "playful" ? 3.5 : 1.2;

  return (
    <div
      style={{ width: size, height: size }}
cat << 'EOF' > client/src/components/pet/DetailedCompanionRig.tsx
import React, { useEffect, useState } from "react";
import { getArchetypeById, UserMood } from "@shared/petCatalog";

interface Props {
  archetypeId: string;
  mood?: UserMood;
  isSpeaking?: boolean;
  size?: number;
  equippedLoadout?: Record<string, string>;
}

export const DetailedCompanionRig: React.FC<Props> = ({
  archetypeId,
  mood = "calm",
  isSpeaking = false,
  size = 128,
  equippedLoadout = {},
}) => {
  const arch = getArchetypeById(archetypeId);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 160);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  const eyeScaleY = blink ? 0.08 : mood === "cozy" || mood === "calm" ? 0.85 : 1;
  const mouthOpen = isSpeaking ? 5 : mood === "hyped" || mood === "playful" ? 3.5 : 1.2;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative select-none flex items-center justify-center transition-transform duration-500"
    >
      <div
        className="absolute inset-2 rounded-full blur-xl opacity-45 animate-pulse"
        style={{ background: `radial-gradient(circle, ${arch.baseColor}, ${arch.accentColor}, transparent)` }}
      />
      <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible drop-shadow-2xl">
        <defs>
          <radialGradient id={`bodyGrad-${arch.id}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={arch.accentColor} />
            <stop offset="55%" stopColor={arch.baseColor} />
            <stop offset="100%" stopColor="#141824" />
          </radialGradient>
          <linearGradient id={`wingGrad-${arch.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={arch.accentColor} stopOpacity="0.95" />
            <stop offset="100%" stopColor={arch.baseColor} stopOpacity="0.4" />
          </linearGradient>
        </defs>

        {arch.id === "ember-fox" && (
          <g>
            <path d="M 125 135 Q 185 115 175 65 Q 150 85 135 110 Z" fill={`url(#wingGrad-${arch.id})`} />
            <polygon points="62,68 48,18 90,52" fill={`url(#bodyGrad-${arch.id})`} />
            <polygon points="138,68 152,18 110,52" fill={`url(#bodyGrad-${arch.id})`} />
          </g>
        )}
        {arch.id === "zephyr-owl" && (
          <g>
            <path d="M 52 105 Q 8 75 18 135 Q 42 145 64 132 Z" fill={`url(#wingGrad-${arch.id})`} />
            <path d="M 148 105 Q 192 75 182 135 Q 158 145 136 132 Z" fill={`url(#wingGrad-${arch.id})`} />
            <polygon points="68,54 55,24 88,46" fill={arch.accentColor} />
            <polygon points="132,54 145,24 112,46" fill={arch.accentColor} />
          </g>
        )}
        {arch.id === "abyssal-koi" && (
          <g>
            <path d="M 55 110 Q 12 95 24 145 Q 48 140 62 128 Z" fill={`url(#wingGrad-${arch.id})`} />
            <path d="M 145 110 Q 188 95 176 145 Q 152 140 138 128 Z" fill={`url(#wingGrad-${arch.id})`} />
            <path d="M 85 48 Q 100 16 115 48 Z" fill={arch.accentColor} />
          </g>
        )}
        {arch.id === "terracotta-golem" && (
          <g>
            <rect x="40" y="96" width="26" height="44" rx="12" fill={`url(#bodyGrad-${arch.id})`} />
            <rect x="134" y="96" width="26" height="44" rx="12" fill={`url(#bodyGrad-${arch.id})`} />
            <circle cx="100" cy="44" r="10" fill="#a3b18a" />
          </g>
        )}
        {arch.id === "nebula-lynx" && (
          <g>
            <ellipse cx="100" cy="34" rx="34" ry="7" fill="none" stroke={arch.accentColor} strokeWidth="2.5" />
            <polygon points="65,64 50,14 92,48" fill={`url(#bodyGrad-${arch.id})`} />
            <polygon points="135,64 150,14 108,48" fill={`url(#bodyGrad-${arch.id})`} />
          </g>
        )}

        <ellipse cx="100" cy="132" rx="44" ry="38" fill={`url(#bodyGrad-${arch.id})`} />
        <circle cx="100" cy="86" r="46" fill={`url(#bodyGrad-${arch.id})`} />

        <g transform={`translate(80, 86) scale(1, ${eyeScaleY})`}>
          <ellipse cx="0" cy="0" rx="10" ry="12" fill="#0b0f17" />
          <circle cx="0" cy="0" r="7.5" fill={arch.eyeColor} />
          <circle cx="-2.5" cy="-3" r="2.8" fill="#ffffff" />
        </g>
        <g transform={`translate(120, 86) scale(1, ${eyeScaleY})`}>
          <ellipse cx="0" cy="0" rx="10" ry="12" fill="#0b0f17" />
          <circle cx="0" cy="0" r="7.5" fill={arch.eyeColor} />
          <circle cx="-2.5" cy="-3" r="2.8" fill="#ffffff" />
        </g>

        <ellipse cx="100" cy="106" rx={isSpeaking ? 8 : 6} ry={mouthOpen} fill="#0b0f17" stroke={arch.accentColor} strokeWidth="1.5" />

        {equippedLoadout?.headgear && (
          <polygon points="82,42 91,26 100,38 109,26 118,42" fill="#FFD166" stroke="#FFF" strokeWidth="1.5" />
        )}
      </svg>
    </div>
  );
};
