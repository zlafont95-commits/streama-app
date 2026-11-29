import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const serviceWorkerSource = readFileSync(resolve(import.meta.dirname, "../../hooks/useServiceWorker.ts"), "utf8");
const notificationSource = readFileSync(resolve(import.meta.dirname, "../../contexts/NotificationContext.tsx"), "utf8");
const themeSource = readFileSync(resolve(import.meta.dirname, "../../contexts/ThemeContext.tsx"), "utf8");

describe("root runtime browser guards", () => {
  it("does not read navigator during service-worker state initialization when it is unavailable", () => {
    expect(serviceWorkerSource).toContain("typeof navigator !== 'undefined' && 'serviceWorker' in navigator");
    expect(serviceWorkerSource).toContain("typeof navigator === 'undefined' ? true : navigator.onLine");
    expect(serviceWorkerSource).toContain("if (import.meta.env.DEV)");
    expect(serviceWorkerSource).toContain("getRegistrations()");
    expect(serviceWorkerSource).toContain("'/sw.js'");
  });

  it("keeps client-side notices ephemeral instead of reading or writing browser storage", () => {
    expect(notificationSource).not.toContain("localStorage.getItem");
    expect(notificationSource).not.toContain("localStorage.setItem");
    expect(notificationSource).toContain("crypto.randomUUID()");
  });

  it("guards theme storage so the root provider can render in restricted browser contexts", () => {
    expect(themeSource).toContain('typeof window !== "undefined" && window.localStorage');
    expect(themeSource).toContain("window.localStorage?.setItem");
  });
});
