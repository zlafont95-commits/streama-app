/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { COMPANION_LABELS, type CompanionType } from "@shared/companion";
import { Pet3DRenderer } from "../Pet3DRenderer";

const fallbackCases: Array<{
  petType: CompanionType;
  glyph: string;
  artPath: string;
}> = [
  {
    petType: "lumina",
    glyph: "spark-starburst",
    artPath: "/manus-storage/streama-companion-lumina_e0d3436d.png",
  },
  {
    petType: "rhythmix",
    glyph: "equalizer-bars",
    artPath: "/manus-storage/streama-companion-rhythmix_de1e881c.png",
  },
  {
    petType: "sonicwing",
    glyph: "sound-wave-rings",
    artPath: "/manus-storage/streama-companion-sonicwing_9e21188d.png",
  },
  {
    petType: "harmonia",
    glyph: "linked-nodes",
    artPath: "/manus-storage/streama-companion-harmonia_ae7e235c.png",
  },
  {
    petType: "echoform",
    glyph: "concentric-ripples",
    artPath: "/manus-storage/streama-companion-echoform_9d91abb8.png",
  },
];

describe("Pet3DRenderer non-canonical fallbacks", () => {
  afterEach(cleanup);

  it.each(fallbackCases)(
    "shows the $petType fallback only after its stored art fails",
    ({ petType, glyph, artPath }) => {
      const petName = "Pip";
      const labels = COMPANION_LABELS[petType];
      const { container, rerender } = render(
        <Pet3DRenderer
          petType={petType}
          petName={petName}
          showParticles={false}
        />
      );

      const stage = screen.getByRole("img", {
        name: `${petName}, ${labels.label} companion, ${labels.skillLabel}`,
      });
      const originalStageClass = stage.getAttribute("class");
      const image = container.querySelector("img");
      expect(image?.getAttribute("src")).toBe(artPath);
      expect(screen.queryByTestId(`pet-art-fallback-${petType}`)).toBeNull();
      expect(screen.queryByText("FALLBACK SYMBOL")).toBeNull();
      expect(screen.getByText(petName)).toBeTruthy();
      expect(screen.getByText(`${labels.label} · idle`)).toBeTruthy();

      fireEvent.error(image!);

      const fallback = screen.getByTestId(`pet-art-fallback-${petType}`);
      rerender(
        <Pet3DRenderer petType={petType} petName={petName} showParticles />
      );
      expect(fallback.getAttribute("data-glyph")).toBe(glyph);
      expect(fallback.getAttribute("aria-hidden")).toBe("true");
      expect(
        screen.getByText("FALLBACK SYMBOL").getAttribute("aria-hidden")
      ).toBe("true");
      expect(screen.queryByText(petName)).toBeNull();
      expect(screen.queryByText(`${labels.label} · idle`)).toBeNull();
      expect(stage.getAttribute("aria-label")).toBe(
        `${petName}, ${labels.label} companion, ${labels.skillLabel}, non-canonical fallback symbol`
      );
      expect(fallback.getAttribute("stroke")).toBe("#f8fafc");
      expect(fallback.getAttribute("stroke-width")).toBe("5");
      expect(stage.getAttribute("class")).toBe(originalStageClass);
      const frame = screen.getByTestId("pet-art-frame");
      expect(frame.getAttribute("data-non-canonical-fallback")).toBe("true");
      expect(frame.className).toContain("border-slate-200");
      expect(frame.className).not.toMatch(/streama-pet-/);
      expect(frame.children).toHaveLength(1);
      expect(frame.firstElementChild).toBe(fallback);
      expect(frame.textContent?.trim()).toBe("");
      expect(screen.getByText("FALLBACK SYMBOL").parentElement).toBe(stage);
      expect(stage.className).toContain("overflow-hidden");
      expect(container.querySelector("[data-animation]")).toBeNull();
      expect(container.querySelector("img")).toBeNull();
    }
  );

  it("tries an explicitly supplied real-art URL before showing its fallback", () => {
    const { container } = render(
      <Pet3DRenderer
        petType="echoform"
        petName="Pip"
        petImageUrl="https://cdn.example.test/echoform.png"
        showParticles={false}
      />
    );

    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "https://cdn.example.test/echoform.png"
    );
    expect(screen.queryByTestId("pet-art-fallback-echoform")).toBeNull();
    expect(screen.queryByText("FALLBACK SYMBOL")).toBeNull();
  });
});
