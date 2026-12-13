import React, { useState } from "react";
import { COMPANION_LABELS, type CompanionType } from "@shared/companion";
import { cn } from "@/lib/utils";
import { ParticleSystem, type ParticleAnimation } from "./ParticleSystem";

export type PetAnimation =
  | "idle"
  | "attack"
  | "defend"
  | "victory"
  | "defeat"
  | "breeding"
  | "evolve";

export interface Pet3DRendererProps {
  petType: CompanionType;
  petName: string;
  animation?: PetAnimation;
  petImageUrl?: string;
  className?: string;
  showParticles?: boolean;
}

const companionAvatar: Record<CompanionType, string> = {
  lumina: "/manus-storage/streama-companion-lumina_e0d3436d.png",
  rhythmix: "/manus-storage/streama-companion-rhythmix_de1e881c.png",
  sonicwing: "/manus-storage/streama-companion-sonicwing_9e21188d.png",
  harmonia: "/manus-storage/streama-companion-harmonia_ae7e235c.png",
  echoform: "/manus-storage/streama-companion-echoform_9d91abb8.png",
};

const animationClass: Record<PetAnimation, string> = {
  idle: "streama-pet-idle",
  attack: "streama-pet-attack",
  defend: "streama-pet-defend",
  victory: "streama-pet-victory",
  defeat: "streama-pet-defeat",
  breeding: "streama-pet-breeding",
  evolve: "streama-pet-evolve",
};

const particleAnimation: Record<PetAnimation, ParticleAnimation> = {
  idle: "idle",
  attack: "burst",
  defend: "shield",
  victory: "burst",
  defeat: "drift",
  breeding: "orbit",
  evolve: "evolve",
};

const fallbackGlyphName: Record<CompanionType, string> = {
  lumina: "spark-starburst",
  rhythmix: "equalizer-bars",
  sonicwing: "sound-wave-rings",
  harmonia: "linked-nodes",
  echoform: "concentric-ripples",
};

/** A neutral, non-canonical symbol shown only when the companion's real artwork cannot load. */
function CompanionFallbackGlyph({ petType }: { petType: CompanionType }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-testid={`pet-art-fallback-${petType}`}
      data-glyph={fallbackGlyphName[petType]}
      viewBox="0 0 96 96"
      className="h-20 w-20 -translate-y-4"
      fill="none"
      stroke="#f8fafc"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {petType === "lumina" ? (
        <>
          <path d="M48 12v22M48 62v22M12 48h22M62 48h22M22.5 22.5l15.6 15.6M57.9 57.9l15.6 15.6M73.5 22.5 57.9 38.1M38.1 57.9 22.5 73.5" />
          <path d="M48 39l3.2 5.8 5.8 3.2-5.8 3.2L48 57l-3.2-5.8L39 48l5.8-3.2L48 39Z" />
        </>
      ) : null}
      {petType === "rhythmix" ? (
        <>
          <path d="M20 60V44M34 70V28M48 62V38M62 74V22M76 56V42" />
        </>
      ) : null}
      {petType === "sonicwing" ? (
        <>
          <circle cx="48" cy="48" r="5" fill="#f8fafc" stroke="none" />
          <path d="M35 35a18.4 18.4 0 0 0 0 26M61 35a18.4 18.4 0 0 1 0 26M24 24a34 34 0 0 0 0 48M72 24a34 34 0 0 1 0 48" />
        </>
      ) : null}
      {petType === "harmonia" ? (
        <>
          <path d="m28 30 40 18-40 18 40-36" />
          <circle cx="28" cy="30" r="8" fill="#0f172a" />
          <circle cx="68" cy="48" r="8" fill="#0f172a" />
          <circle cx="28" cy="66" r="8" fill="#0f172a" />
        </>
      ) : null}
      {petType === "echoform" ? (
        <>
          <circle cx="48" cy="48" r="10" />
          <circle cx="48" cy="48" r="24" />
          <circle cx="48" cy="48" r="38" />
        </>
      ) : null}
    </svg>
  );
}

/**
 * Accessible CSS/WebGL-free pet stage. The API intentionally mirrors the supplied
 * 3D renderer while using Streama's verified avatar assets and reduced-motion CSS.
 */
export function Pet3DRenderer({
  petType,
  petName,
  animation = "idle",
  petImageUrl,
  className,
  showParticles = true,
}: Pet3DRendererProps) {
  const label = COMPANION_LABELS[petType];
  const imageUrl = petImageUrl ?? companionAvatar[petType];
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const isImageFallback = failedImageUrl === imageUrl;

  return (
    <div
      className={cn(
        "relative isolate grid min-h-52 place-items-center overflow-hidden rounded-3xl border border-cyan-200/15 bg-slate-950/80",
        className
      )}
      data-testid="pet-art-stage"
      aria-label={`${petName}, ${label.label} companion, ${label.skillLabel}${isImageFallback ? ", non-canonical fallback symbol" : ""}`}
      role="img"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(103,232,249,0.18),transparent_55%)]" />
      {isImageFallback ? (
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-3 z-20 -translate-x-1/2 whitespace-nowrap rounded border border-slate-300/70 bg-slate-950/95 px-2 py-1 text-[10px] font-semibold tracking-[0.12em] text-slate-100 shadow-sm"
        >
          FALLBACK SYMBOL
        </span>
      ) : null}
      {showParticles && !isImageFallback ? (
        <ParticleSystem animation={particleAnimation[animation]} />
      ) : null}
      <div
        data-testid="pet-art-frame"
        data-non-canonical-fallback={isImageFallback ? "true" : "false"}
        className={cn(
          "relative z-10 grid h-36 w-36 place-items-center",
          isImageFallback
            ? "rounded-2xl border-2 border-slate-200 bg-slate-950 ring-2 ring-slate-400/70"
            : "rounded-[42%_58%_52%_48%/55%_45%_55%_45%] bg-gradient-to-br from-cyan-300/15 to-violet-300/15 ring-1 ring-cyan-200/25",
          !isImageFallback && animationClass[animation]
        )}
      >
        {isImageFallback ? (
          <CompanionFallbackGlyph petType={petType} />
        ) : (
          <img
            src={imageUrl}
            alt=""
            className="h-full w-full object-contain"
            onError={() => setFailedImageUrl(imageUrl)}
          />
        )}
      </div>
      {!isImageFallback ? (
        <div className="absolute inset-x-0 bottom-3 z-10 text-center">
          <p className="text-sm font-semibold text-cyan-100">{petName}</p>
          <p className="text-xs text-slate-400">
            {label.label} · {animation}
          </p>
        </div>
      ) : null}
    </div>
  );
}
