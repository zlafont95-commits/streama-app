/** @vitest-environment jsdom */

import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { COMPANION_TYPES, type CompanionType } from "@shared/companion";
import { COMPANION_PRESENCE_VISUALS } from "@/lib/companionPresence";
import { CompanionArtwork } from "../CompanionArtwork";

const fallbackGlyphs: Record<CompanionType, string> = {
  lumina: "spark-starburst",
  rhythmix: "equalizer-bars",
  sonicwing: "sound-wave-rings",
  harmonia: "linked-nodes",
  echoform: "concentric-ripples",
};

describe("CompanionArtwork fallback integration", () => {
  afterEach(cleanup);

  it.each(COMPANION_TYPES)(
    "renders the canonical $petType artwork and its matching fallback glyph",
    petType => {
      const onImageError = vi.fn();
      const { container } = render(
        <CompanionArtwork
          petType={petType}
          ariaLabel={`${petType} companion`}
          onImageError={onImageError}
        />
      );

      const art = screen.getByTestId("companion-art");
      const image = container.querySelector("img");
      expect(art.getAttribute("data-pet-type")).toBe(petType);
      expect(art.getAttribute("data-art-fallback")).toBe("false");
      expect(image?.getAttribute("src")).toBe(
        COMPANION_PRESENCE_VISUALS[petType].avatar
      );
      expect(screen.queryByTestId(`pet-art-fallback-${petType}`)).toBeNull();

      fireEvent.error(image!);

      const fallback = screen.getByTestId(`pet-art-fallback-${petType}`);
      expect(onImageError).toHaveBeenCalledOnce();
      expect(art.getAttribute("data-art-fallback")).toBe("true");
      expect(fallback.getAttribute("data-glyph")).toBe(fallbackGlyphs[petType]);
      expect(fallback.getAttribute("aria-hidden")).toBe("true");
      expect(art.getAttribute("aria-label")).toBe(
        `${petType} companion, non-canonical fallback symbol`
      );
      expect(container.querySelector("img")).toBeNull();
    }
  );

  it("resets a failed image when its resolved URL changes", () => {
    const onImageError = vi.fn();
    const { container, rerender } = render(
      <CompanionArtwork
        petType="echoform"
        imageUrl="/art/first.png"
        ariaLabel="Echoform companion"
        onImageError={onImageError}
      />
    );

    fireEvent.error(container.querySelector("img")!);
    expect(screen.getByTestId("pet-art-fallback-echoform")).toBeTruthy();

    rerender(
      <CompanionArtwork
        petType="echoform"
        imageUrl="/art/second.png"
        ariaLabel="Echoform companion"
        onImageError={onImageError}
      />
    );

    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "/art/second.png"
    );
    expect(screen.queryByTestId("pet-art-fallback-echoform")).toBeNull();
    expect(screen.getByTestId("companion-art").getAttribute("data-art-fallback")).toBe(
      "false"
    );
  });

  it("keeps the decorative frame, overlay, and non-interactive artwork contract in fallback mode", () => {
    const { container } = render(
      <CompanionArtwork petType="lumina" ariaLabel="Lumina companion" />
    );

    const art = screen.getByTestId("companion-art");
    expect(art.querySelector(".streama-companion-art__halo")).not.toBeNull();
    expect(art.querySelectorAll(".streama-companion-art__orbit")).toHaveLength(2);
    expect(art.querySelectorAll(".streama-companion-art__glint")).toHaveLength(2);
    expect(art.querySelector(".streama-companion-art__motif")).not.toBeNull();
    expect(container.querySelector("img")?.getAttribute("draggable")).toBe("false");
    expect(container.querySelector("img")?.className).toContain(
      "streama-companion-art__portrait"
    );

    fireEvent.error(container.querySelector("img")!);

    expect(art.querySelector(".streama-companion-art__halo")).not.toBeNull();
    expect(art.querySelectorAll(".streama-companion-art__orbit")).toHaveLength(2);
    expect(art.querySelectorAll(".streama-companion-art__glint")).toHaveLength(2);
    expect(art.querySelector(".streama-companion-art__motif")).not.toBeNull();
    expect(screen.getByTestId("pet-art-fallback-lumina")).toBeTruthy();
  });
});
