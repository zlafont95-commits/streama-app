import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../../..");
const layout = readFileSync(resolve(root, "client/src/components/YouTubeLayout.tsx"), "utf8");
const points = readFileSync(resolve(root, "client/src/pages/PointsDashboard.tsx"), "utf8");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");
const companion = readFileSync(resolve(root, "client/src/components/CompanionExperience.tsx"), "utf8");
const styles = readFileSync(resolve(root, "client/src/index.css"), "utf8");
const contentGrid = readFileSync(resolve(root, "client/src/components/ContentGrid.tsx"), "utf8");
const runtime = readFileSync(resolve(root, "client/src/components/AppRuntime.tsx"), "utf8");

describe("runtime shell integrity", () => {
  it("imports every React hook used by the shared layout", () => {
    const importedHooks = layout.match(/import React,\s*\{([^}]+)\}\s*from ['"]react['"]/u)?.[1].split(",").map(hook => hook.trim()) ?? [];
    ["useCallback", "useEffect", "useMemo", "useRef", "useState"].forEach(hook => expect(importedHooks).toContain(hook));
    expect(layout).toContain("useEffect(() => {");
  });

  it("keeps Points Dashboard restricted to persisted account points rather than browser display-state animation", () => {
    expect(points).toContain("trpc.engagement.getUserPoints.useQuery()");
    expect(points).toContain("trpc.engagement.getPointsTransactions.useQuery");
    expect(points).not.toContain("displayPoints");
    expect(points).toContain("useRealtimeSubscription");
  });

  it("mounts the shared runtime directly instead of holding the root behind an artificial preparation delay", () => {
    expect(app).toContain('import AppRuntime from "./components/AppRuntime";');
    expect(app).toContain("<PageTransition>");
    expect(app).toContain("<Router />");
    expect(app).not.toContain("const [runtimeReady, setRuntimeReady]");
    expect(app).toContain("const { currentPath } = useNavigation();");
    expect(app).toContain('className="streama-route-stage streama-route-enter"');
    expect(app).toContain("key={currentPath}");
    expect(styles).toContain(".streama-route-stage");
    expect(styles).toContain(".streama-route-enter");
    expect(app).not.toContain('isVisible ? "opacity-100" : "opacity-0"');
  });

  it("imports the tRPC client used by the shared companion runtime", () => {
    expect(companion).toContain('import { trpc } from "@/lib/trpc";');
    expect(companion).toContain("trpc.companion.getState.useQuery");
  });

  it("uses statically discoverable Tailwind grid classes for every supported column count", () => {
    expect(contentGrid).toContain("const columnClassByCount");
    expect(contentGrid).toContain("'xl:grid-cols-4'");
    expect(contentGrid).not.toContain("xl:grid-cols-${columns}");
  });

  it("does not mount the unused simulated WebSocket provider at the application root", () => {
    expect(runtime).not.toContain('from "../contexts/WebSocketContext"');
    expect(runtime).not.toContain("<WebSocketProvider>");
    expect(runtime).toContain("<NotificationProvider><TooltipProvider>");
  });

  it("does not schedule retired provider-unavailable licensing validation inside the browser runtime", () => {
    expect(runtime).not.toContain("LicenseEnforcementWrapper");
    expect(runtime).not.toContain("setInterval");
    expect(runtime).not.toContain("performPeriodicValidation");
  });

  it("loads the companion overlay lazily so it cannot block the visible shell", () => {
    expect(runtime).toContain('const CompanionExperience = lazy(() => import("./CompanionExperience"));');
    expect(runtime).not.toContain('const StreamaAssistant = lazy(() => import("./StreamaAssistant"));');
    expect(runtime).toContain('const LegalAcceptanceGate = lazy(() => import("./LegalAcceptanceGate"));');
    expect(runtime).toContain("<Suspense fallback={null}><CompanionExperience /><LegalAcceptanceGate /></Suspense>");
  });

  it("uses bounded CSS roaming for the companion without browser timers and respects reduced motion", () => {
    expect(companion).toContain("const roaming = companion.roamingEnabled && !reducedMotion && !compactViewport && !expanded && !quiet");
    expect(companion).toContain("window.innerWidth <= 639 || window.innerHeight <= 360");
    expect(companion).not.toContain("window.setInterval");
    expect(companion).not.toContain("window.setTimeout");
    expect(companion).not.toContain("Math.random()");
    expect(styles).toContain("@keyframes streama-companion-roam");
    expect(styles).toContain(".streama-companion-roam");
    expect(styles).toContain("@media (max-width: 639px), (max-height: 360px)");
    expect(styles).toContain("left: 32%;");
    expect(styles).toContain("left: 68%;");
    expect(styles).not.toContain("calc(36vw - 50%)");
    expect(styles).toContain("@media (prefers-reduced-motion: reduce)");
  });
});
