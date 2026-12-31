import React from "react";
import type { CompanionType } from "@shared/companion";

const fallbackGlyphName: Record<CompanionType, string> = {
  lumina: "spark-starburst",
  rhythmix: "equalizer-bars",
  sonicwing: "sound-wave-rings",
  harmonia: "linked-nodes",
  echoform: "concentric-ripples",
};

/** A neutral, non-canonical symbol used only when the companion artwork cannot load. */
export function CompanionFallbackGlyph({
  petType,
  className = "",
}: {
  petType: CompanionType;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-testid={`pet-art-fallback-${petType}`}
      data-glyph={fallbackGlyphName[petType]}
      viewBox="0 0 96 96"
      className={`streama-companion-art__fallback ${className}`}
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
      {petType === "rhythmix" ? <path d="M20 60V44M34 70V28M48 62V38M62 74V22M76 56V42" /> : null}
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
