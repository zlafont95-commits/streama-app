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
});
