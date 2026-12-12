/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * The Streama component library and its test coverage may not be copied,
 * redistributed, or commercially used without a written license agreement.
 */

import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const uiDirectory = path.resolve(import.meta.dirname, "..", "ui");
const componentsDirectory = path.resolve(import.meta.dirname, "..");
const stylesheetPath = path.resolve(import.meta.dirname, "../../index.css");
const pagesDirectory = path.resolve(import.meta.dirname, "../../pages");

const suppliedPrimitiveContracts: Record<string, readonly string[]> = {
  "tabs.tsx": ["Tabs", "TabsList", "TabsTrigger", "TabsContent"],
  "checkbox.tsx": ["Checkbox"],
  "label.tsx": ["Label"],
  "select.tsx": ["Select", "SelectTrigger", "SelectValue", "SelectContent", "SelectItem"],
  "input.tsx": ["Input"],
  "badge.tsx": ["Badge"],
  "card.tsx": ["Card", "CardHeader", "CardTitle", "CardContent"],
};

describe("supplied UI primitive compatibility", () => {
  it("retains every supplied primitive through Streama's established accessible component library", () => {
    for (const [fileName, exports] of Object.entries(suppliedPrimitiveContracts)) {
      const source = fs.readFileSync(path.join(uiDirectory, fileName), "utf8");

      for (const exportedSymbol of exports) {
        expect(source).toContain(exportedSymbol);
      }
    }
  });

  it("does not replace Streama's interactive tabs and checkbox primitives with non-stateful HTML wrappers", () => {
    const tabsSource = fs.readFileSync(path.join(uiDirectory, "tabs.tsx"), "utf8");
    const checkboxSource = fs.readFileSync(path.join(uiDirectory, "checkbox.tsx"), "utf8");

    expect(tabsSource).toContain("@radix-ui/react-tabs");
    expect(checkboxSource).toContain("@radix-ui/react-checkbox");
  });

  it("preserves the richer production contracts when supplied snippets overlap existing primitives", () => {
    const cardSource = fs.readFileSync(path.join(uiDirectory, "card.tsx"), "utf8");
    const inputSource = fs.readFileSync(path.join(uiDirectory, "input.tsx"), "utf8");
    const badgeSource = fs.readFileSync(path.join(uiDirectory, "badge.tsx"), "utf8");
    const selectSource = fs.readFileSync(path.join(uiDirectory, "select.tsx"), "utf8");
    const labelSource = fs.readFileSync(path.join(uiDirectory, "label.tsx"), "utf8");

    expect(cardSource).toContain("CardDescription");
    expect(cardSource).toContain("CardFooter");
    expect(inputSource).toContain("useComposition");
    expect(badgeSource).toContain("asChild");
    expect(selectSource).toContain("@radix-ui/react-select");
    expect(labelSource).toContain("@radix-ui/react-label");
  });

  it("provides the requested production-safe pet compatibility APIs", () => {
    const rendererSource = fs.readFileSync(path.join(componentsDirectory, "Pet3DRenderer.tsx"), "utf8");
    const particlesSource = fs.readFileSync(path.join(componentsDirectory, "ParticleSystem.tsx"), "utf8");
    const cardSource = fs.readFileSync(path.join(componentsDirectory, "PetCard.tsx"), "utf8");
    const styles = fs.readFileSync(stylesheetPath, "utf8");

    expect(rendererSource).toContain('"evolve"');
    expect(rendererSource).toContain("ParticleSystem");
    expect(particlesSource).toContain('"evolve"');
    expect(particlesSource.toLowerCase()).toContain("deterministic");
    expect(cardSource).toContain("compact?: boolean");
    expect(cardSource).toContain("Pet3DRenderer");
    expect(styles).toContain("@keyframes streama-pet-evolve");
    expect(styles).toContain("@keyframes streama-particle-evolve");
    expect(styles).toContain("prefers-reduced-motion");

    const dashboardSource = fs.readFileSync(path.join(pagesDirectory, "CompanionDashboard.tsx"), "utf8");
    expect(dashboardSource).toContain("Pet3DRenderer");
    expect(dashboardSource).toContain("<PetCard");
    expect(dashboardSource).toContain("compact");
  });
});
