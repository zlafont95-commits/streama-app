import { cn } from "@/lib/utils";

export type ParticleAnimation = "idle" | "burst" | "shield" | "drift" | "orbit" | "evolve";

export interface ParticleSystemProps {
  animation?: ParticleAnimation;
  count?: number;
  className?: string;
}

const particlePositions = [
  "left-[18%] top-[28%]",
  "left-[28%] top-[62%]",
  "left-[42%] top-[18%]",
  "left-[58%] top-[24%]",
  "left-[72%] top-[58%]",
  "left-[82%] top-[34%]",
  "left-[64%] top-[76%]",
  "left-[36%] top-[78%]",
] as const;

/** Deterministic decorative particles; no random or server-generated data is used. */
export function ParticleSystem({ animation = "idle", count = 8, className }: ParticleSystemProps) {
  const visibleParticles = particlePositions.slice(0, Math.max(0, Math.min(count, particlePositions.length)));
  return (
    <div className={cn("pointer-events-none absolute inset-0", className)} aria-hidden="true" data-animation={animation}>
      {visibleParticles.map((position, index) => (
        <span
          key={`${position}-${index}`}
          className={cn("absolute h-1.5 w-1.5 rounded-full bg-cyan-200/70 shadow-[0_0_14px_rgba(103,232,249,0.85)]", `streama-particle-${animation}`, position)}
          style={{ animationDelay: `${index * 120}ms` }}
        />
      ))}
    </div>
  );
}
