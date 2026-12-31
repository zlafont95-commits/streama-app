import React, { useState } from "react";
import { COMPANION_LABELS, type CompanionType } from "@shared/companion";
import { COMPANION_PRESENCE_VISUALS } from "@/lib/companionPresence";
import { cn } from "@/lib/utils";
import { CompanionArtwork } from "./CompanionArtwork";
import { CompanionFallbackGlyph } from "./CompanionFallbackGlyph";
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

/** Accessible CSS/WebGL-free pet stage using canonical Streama artwork. */
export function Pet3DRenderer({
  petType,
  petName,
  animation = "idle",
  petImageUrl,
  className,
  showParticles = true,
}: Pet3DRendererProps) {
  const label = COMPANION_LABELS[petType];
  const imageUrl = petImageUrl ?? COMPANION_PRESENCE_VISUALS[petType].avatar;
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
          <CompanionArtwork
            petType={petType}
            imageUrl={imageUrl}
            className="h-full w-full"
            onImageError={() => setFailedImageUrl(imageUrl)}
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
