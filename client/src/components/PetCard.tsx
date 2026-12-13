import { COMPANION_LABELS, getCompanionEvolution, type CompanionSkill, type CompanionType } from "@shared/companion";
import { cn } from "@/lib/utils";
import { Pet3DRenderer, type PetAnimation } from "./Pet3DRenderer";

export interface PetCardCompanion {
  id?: number;
  petType: CompanionType;
  displayName: string;
  level: number;
  experience: number;
  skill?: CompanionSkill;
  animation?: PetAnimation;
  imageUrl?: string;
}

export interface PetCardProps {
  pet: PetCardCompanion;
  compact?: boolean;
  className?: string;
  onSelect?: (pet: PetCardCompanion) => void;
}

export function PetCard({ pet, compact = false, className, onSelect }: PetCardProps) {
  const definition = COMPANION_LABELS[pet.petType];
  const evolution = getCompanionEvolution(pet.level);
  const content = (
    <article className={cn("overflow-hidden rounded-2xl border border-white/10 bg-slate-950/75 text-slate-100 shadow-xl", className)}>
      <Pet3DRenderer
        petType={pet.petType}
        petName={pet.displayName}
        petImageUrl={pet.imageUrl}
        animation={pet.animation ?? "idle"}
        showParticles={!compact}
        className={compact ? "min-h-28 rounded-none border-0" : "rounded-none border-0"}
      />
      <div className={cn("space-y-2", compact ? "p-3" : "p-4")}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-cyan-100">{pet.displayName}</h3>
            <p className="text-xs text-slate-400">{definition.label} · {definition.skillLabel}</p>
          </div>
          <span className="rounded-full bg-cyan-300/10 px-2 py-1 text-xs font-semibold text-cyan-200">Lv. {pet.level}</span>
        </div>
        {!compact ? <>
          <div className="h-2 overflow-hidden rounded-full bg-white/10" aria-label={`${pet.experience} experience`}>
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400" style={{ width: `${Math.min(100, Math.max(4, (pet.experience % 60) / 60 * 100))}%` }} />
          </div>
          <p className="text-xs text-amber-100">{evolution.current.label} evolution</p>
        </> : null}
      </div>
    </article>
  );

  return onSelect ? <button type="button" className="block w-full text-left" onClick={() => onSelect(pet)} aria-label={`Select ${pet.displayName}`}>{content}</button> : content;
}
