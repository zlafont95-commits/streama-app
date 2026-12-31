import React, { useEffect, useState } from "react";
import type { CompanionType } from "@shared/companion";
import { COMPANION_PRESENCE_VISUALS } from "@/lib/companionPresence";
import { CompanionFallbackGlyph } from "./CompanionFallbackGlyph";
import "./CompanionArtwork.css";

type CompanionArtworkProps = {
  petType: CompanionType;
  imageUrl?: string;
  className?: string;
  imageClassName?: string;
  ariaLabel?: string;
  onImageError?: () => void;
};

/** Decorative frame for the canonical companion asset; it never changes saved appearance. */
export function CompanionArtwork({
  petType,
  imageUrl,
  className = "",
  imageClassName = "",
  ariaLabel,
  onImageError,
}: CompanionArtworkProps) {
  const visual = COMPANION_PRESENCE_VISUALS[petType];
  const resolvedImageUrl = imageUrl ?? visual.avatar;
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const isFallback = failedImageUrl === resolvedImageUrl;
  useEffect(() => {
    setFailedImageUrl(null);
  }, [resolvedImageUrl]);

  return (
    <span
      data-testid="companion-art"
      data-pet-type={petType}
      data-art-fallback={isFallback ? "true" : "false"}
      className={`streama-companion-art ${className}`}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel ? `${ariaLabel}${isFallback ? ", non-canonical fallback symbol" : ""}` : undefined}
      aria-hidden={ariaLabel ? undefined : true}
    >
      <span className="streama-companion-art__halo" />
      <span className="streama-companion-art__orbit streama-companion-art__orbit--outer" />
      <span className="streama-companion-art__orbit streama-companion-art__orbit--inner" />
      <span className="streama-companion-art__motif" />
      <span className="streama-companion-art__glint streama-companion-art__glint--one" />
      <span className="streama-companion-art__glint streama-companion-art__glint--two" />
      {isFallback ? (
        <CompanionFallbackGlyph petType={petType} />
      ) : (
        <img
          src={resolvedImageUrl}
          alt=""
          draggable={false}
          onError={() => {
            setFailedImageUrl(resolvedImageUrl);
            onImageError?.();
          }}
          className={`streama-companion-art__portrait ${imageClassName}`}
        />
      )}
    </span>
  );
}
