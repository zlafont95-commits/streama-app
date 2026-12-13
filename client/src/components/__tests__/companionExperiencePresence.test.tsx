// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { COMPANION_LABELS, COMPANION_SKILL_BY_TYPE, COMPANION_TYPES, type CompanionType } from "@shared/companion";
import {
  COMPANION_PET_REACTIONS,
  COMPANION_PRESENCE_VISUALS,
  AI_OVERLAY_SENSITIVE_ROUTE_PREFIXES,
  getCompanionPresenceState,
  getCompanionRouteCategory,
  getCompanionRouteCue,
  isGlobalAiOverlaySensitiveRoute,
} from "@/lib/companionPresence";
import CompanionExperience from "../CompanionExperience";
import StreamaAssistant from "../StreamaAssistant";

const mocks = vi.hoisted(() => {
  const mutation = () => ({ mutate: vi.fn(), isPending: false, error: null });
  return {
    location: "/discover",
    navigate: vi.fn(),
    user: { id: 42 },
    authLoading: false,
    query: vi.fn(),
    assistantQuery: vi.fn(),
    subscription: vi.fn(),
    mutationOptions: {} as Record<string, unknown>,
    assistantMutationOptions: {} as Record<string, unknown>,
    mutations: {
      select: mutation(),
      interact: mutation(),
      roaming: mutation(),
      ask: mutation(),
      guide: mutation(),
      assistantSettings: mutation(),
      assistantAsk: mutation(),
      assistantFeedback: mutation(),
      assistantClear: mutation(),
    },
    utils: {
      companion: {
        getState: {
          invalidate: vi.fn(),
          setData: vi.fn(),
        },
      },
      streamaAssistant: { getState: { invalidate: vi.fn() } },
    },
  };
});

vi.mock("@/lib/trpc", () => {
  const mutation = (name: keyof typeof mocks.mutations) => ({
    useMutation: (options: unknown) => {
      if (name.startsWith("assistant")) mocks.assistantMutationOptions[name] = options;
      else mocks.mutationOptions[name] = options;
      return mocks.mutations[name];
    },
  });
  return {
    trpc: {
      useUtils: () => mocks.utils,
      companion: {
        getState: { useQuery: (...args: unknown[]) => mocks.query(...args) },
        select: mutation("select"),
        interact: mutation("interact"),
        setRoaming: mutation("roaming"),
        ask: mutation("ask"),
        guide: mutation("guide"),
      },
      streamaAssistant: {
        getState: { useQuery: (...args: unknown[]) => mocks.assistantQuery(...args) },
        updateSettings: mutation("assistantSettings"),
        ask: mutation("assistantAsk"),
        recordFeedback: mutation("assistantFeedback"),
        clearMemory: mutation("assistantClear"),
      },
    },
  };
});

vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({ user: mocks.user, isAuthenticated: true, loading: mocks.authLoading }),
}));

vi.mock("@/hooks/useRealtimeSubscription", () => ({
  useRealtimeSubscription: (options: unknown) => mocks.subscription(options),
}));

vi.mock("wouter", () => ({
  useLocation: () => [mocks.location, mocks.navigate],
}));

function stateFor(petType: CompanionType, roamingEnabled = false) {
  return {
    data: {
      companion: {
        id: 3,
        userId: 42,
        petType,
        displayName: COMPANION_LABELS[petType].label,
        level: 4,
        experience: 183,
        affinity: 52,
        energy: 100,
        mood: "happy",
        roamingEnabled,
        appearance: JSON.stringify({ accent: "cyan", variant: "default" }),
      },
      skills: [{ id: 8, skill: COMPANION_SKILL_BY_TYPE[petType], level: 2, experience: 14, unlocked: true }],
      recentActivity: [],
    },
    isLoading: false,
    isFetched: true,
    isError: false,
    refetch: vi.fn(),
  };
}

function stateWithoutPet() {
  return { data: null, isLoading: false, isFetched: true, isError: false, refetch: vi.fn() };
}

function queryEnabledValues() {
  return mocks.query.mock.calls.map(([, options]) => options?.enabled);
}

function assistantQueryEnabledValues() {
  return mocks.assistantQuery.mock.calls.map(([, options]) => options?.enabled);
}

function subscriptionEnabledValues() {
  return mocks.subscription.mock.calls.map(([options]) => options?.enabled);
}

function setViewport(width: number, height: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: height });
  window.dispatchEvent(new Event("resize"));
}

beforeEach(() => {
  localStorage.clear();
  setViewport(1024, 768);
  mocks.location = "/discover";
  mocks.user = { id: 42 };
  mocks.authLoading = false;
  mocks.navigate.mockReset();
  mocks.query.mockReset().mockReturnValue(stateFor("lumina"));
  mocks.assistantQuery.mockReset().mockReturnValue({ data: { enabled: false, learningEnabled: false }, isLoading: false, isFetched: true, isError: false });
  mocks.subscription.mockReset();
  mocks.mutationOptions = {};
  mocks.assistantMutationOptions = {};
  Object.values(mocks.mutations).forEach(item => {
    item.mutate.mockReset();
    item.isPending = false;
    item.error = null;
  });
  mocks.utils.companion.getState.invalidate.mockReset();
  mocks.utils.companion.getState.setData.mockReset();
  mocks.utils.streamaAssistant.getState.invalidate.mockReset();
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
});

afterEach(() => cleanup());

describe("companion presence route policy", () => {
  it.each([
    ["/payment/success", "registered payment success route"],
    ["/oauth/callback", "registered OAuth callback route"],
    ["/subscription-info", "registered subscription information route"],
    ["/payment-history", "billing history"],
    ["/checkout", "checkout"],
    ["/subscription", "subscription management"],
    ["/integrations", "connected provider credentials"],
    ["/oauth-connections", "provider authorization"],
    ["/api-keys", "credential management"],
    ["/admin/creator-catalog", "privileged catalog review"],
    ["/analytics", "account analytics"],
    ["/live-metrics", "live metrics"],
    ["/settings/security", "security settings"],
    ["/messages", "private messages"],
    ["/video-chat", "private live session"],
    ["/music-queue", "private listening queue"],
    ["/listening-history", "private listening history"],
    ["/companion/multiplayer", "consent-sensitive multiplayer"],
    ["/companion/collectible", "companion collectible management"],
  ])("does not enable either global AI query or the companion realtime subscription on %s (%s)", async route => {
    mocks.location = route;
    render(<><CompanionExperience /><StreamaAssistant /></>);
    await waitFor(() => expect(mocks.assistantQuery).toHaveBeenCalled());
    expect(queryEnabledValues().every(value => value === false)).toBe(true);
    expect(assistantQueryEnabledValues().every(value => value === false)).toBe(true);
    expect(subscriptionEnabledValues().every(value => value === false)).toBe(true);
    expect(screen.queryByRole("button", { name: /Open .* companion/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Open Streama Assistant" })).toBeNull();
    expect(isGlobalAiOverlaySensitiveRoute(route)).toBe(true);
  });

  it.each(["/products", "/pricing", "/creator-catalog", "/rewards", "/push-notifications", "/playlist-import", "/companion"])("keeps ordinary route %s eligible for opt-in global companions", async route => {
    mocks.location = route;
    render(<><CompanionExperience /><StreamaAssistant /></>);
    await waitFor(() => expect(queryEnabledValues()).toContain(true));
    await waitFor(() => expect(assistantQueryEnabledValues()).toContain(true));
    expect(isGlobalAiOverlaySensitiveRoute(route)).toBe(false);
  });

  it("keeps safe feature routes present and classifies routes without leaking path text", async () => {
    mocks.location = "/playlists/private-list-id?private=detail#track";
    render(<CompanionExperience />);
    await waitFor(() => expect(queryEnabledValues()).toContain(true));
    expect(isGlobalAiOverlaySensitiveRoute("/discover")).toBe(false);
    expect(getCompanionRouteCategory("/playlists/private-list-id?private=detail#track")).toBe("playlists");
    expect(getCompanionRouteCategory("/playlist-import")).toBe("playlists");
    expect(getCompanionRouteCategory("/companion")).toBe("general");
    expect(getCompanionRouteCategory("/music-queue/123?private=detail#track")).toBe("general");
    expect(getCompanionRouteCategory("/music-notes/private")).toBe("general");
    expect(getCompanionRouteCategory("/payment/success?session=secret")).toBe("general");
  });

  it("does not mistake route-name prefixes for sensitive route matches", () => {
    expect(isGlobalAiOverlaySensitiveRoute("/privacy-policy")).toBe(false);
    expect(isGlobalAiOverlaySensitiveRoute("/playlist-library")).toBe(false);
    expect(isGlobalAiOverlaySensitiveRoute("/accounting")).toBe(false);
    expect(isGlobalAiOverlaySensitiveRoute("/payment-success")).toBe(false);
    expect(isGlobalAiOverlaySensitiveRoute("/oauth-callback")).toBe(false);
    expect(isGlobalAiOverlaySensitiveRoute("/subscription-manager")).toBe(false);
    expect(isGlobalAiOverlaySensitiveRoute("////PAYMENT//SUCCESS/?session=secret")).toBe(true);
    expect(isGlobalAiOverlaySensitiveRoute("/oauth%2Fcallback")).toBe(true);
    expect(AI_OVERLAY_SENSITIVE_ROUTE_PREFIXES).toContain("/payment/success");
    expect(AI_OVERLAY_SENSITIVE_ROUTE_PREFIXES).toContain("/subscription-info");
  });
});

describe("companion state and opt-in behavior", () => {
  it("distinguishes loading, error, successful no-pet, deferred, hidden, and active states", () => {
    expect(getCompanionPresenceState({ hasCompanion: false, hasLoaded: false, isLoading: true, isError: false, deferred: false, hidden: false })).toBe("loading");
    expect(getCompanionPresenceState({ hasCompanion: false, hasLoaded: true, isLoading: false, isError: true, deferred: false, hidden: false })).toBe("error");
    expect(getCompanionPresenceState({ hasCompanion: false, hasLoaded: true, isLoading: false, isError: false, deferred: false, hidden: false })).toBe("onboarding");
    expect(getCompanionPresenceState({ hasCompanion: false, hasLoaded: true, isLoading: false, isError: false, deferred: true, hidden: false })).toBe("deferred");
    expect(getCompanionPresenceState({ hasCompanion: true, hasLoaded: true, isLoading: false, isError: false, deferred: false, hidden: false })).toBe("active");
    expect(getCompanionPresenceState({ hasCompanion: true, hasLoaded: true, isLoading: false, isError: false, deferred: false, hidden: true })).toBe("hidden");
  });

  it("keeps a query error truthful and never presents onboarding as a fallback", async () => {
    mocks.query.mockReturnValue({ data: undefined, isLoading: false, isFetched: true, isError: true, error: new Error("offline"), refetch: vi.fn() });
    render(<CompanionExperience />);
    expect(await screen.findByText("Your companion could not be loaded.")).not.toBeNull();
    expect(screen.queryByText("Choose a companion for your journey.")).toBeNull();
    expect(screen.getByRole("button", { name: "Try again" })).not.toBeNull();
  });

  it("shows a real loading state before deciding whether onboarding is needed", async () => {
    mocks.query.mockReturnValue({ data: undefined, isLoading: true, isFetched: false, isError: false, refetch: vi.fn() });
    render(<CompanionExperience />);
    expect(await screen.findByRole("status", { name: "Loading your companion" })).not.toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("makes choose-later durable and leaves an accessible way to open onboarding again", async () => {
    mocks.query.mockReturnValue(stateWithoutPet());
    const { unmount } = render(<CompanionExperience />);
    expect(await screen.findByRole("dialog")).not.toBeNull();
    expect(screen.getByText(/If you choose “Maybe later,” that choice is saved only in this browser\./)).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Maybe later" }));
    expect(await screen.findByRole("button", { name: "Choose a companion" })).not.toBeNull();
    expect(localStorage.getItem("streama-companion-deferred:42")).toBe("true");

    unmount();
    render(<CompanionExperience />);
    expect(await screen.findByRole("button", { name: "Choose a companion" })).not.toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("moves focus into onboarding, traps Tab, and dismisses on Escape", async () => {
    mocks.query.mockReturnValue(stateWithoutPet());
    render(<CompanionExperience />);

    const dialog = await screen.findByRole("dialog");
    const dismiss = screen.getByRole("button", { name: "Choose a companion later" });
    const lastControl = screen.getByRole("button", { name: "Maybe later" });
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.activeElement).toBe(dismiss);

    lastControl.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(dismiss);
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(lastControl);

    fireEvent.keyDown(document, { key: "Escape" });
    const chooseCompanion = await screen.findByRole("button", { name: "Choose a companion" });
    await waitFor(() => expect(document.activeElement).toBe(chooseCompanion));
  });

  it("keeps hide and quiet choices local to this browser and stops roaming until resumed", async () => {
    mocks.query.mockReturnValue(stateFor("rhythmix", true));
    const { unmount } = render(<CompanionExperience />);
    const petLauncher = await screen.findByRole("button", { name: "Open Rhythmix companion" });
    expect(document.querySelector(".streama-companion-roam")).not.toBeNull();
    fireEvent.click(petLauncher);

    fireEvent.click(screen.getByRole("button", { name: "Quiet mode" }));
    expect(screen.getByRole("button", { name: "Quiet on" }).getAttribute("aria-pressed")).toBe("true");
    expect(localStorage.getItem("streama-companion-quiet:42")).toBe("true");
    const visibleOrbs = Array.from(document.querySelectorAll('[data-pet-type="rhythmix"]'));
    expect(visibleOrbs.length).toBeGreaterThan(0);
    expect(visibleOrbs.every(orb => !orb.className.includes(COMPANION_PRESENCE_VISUALS.rhythmix.motionClass))).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Hide in this browser" }));
    const showCompanion = await screen.findByRole("button", { name: "Show your companion on this browser" });
    await waitFor(() => expect(document.activeElement).toBe(showCompanion));
    expect(localStorage.getItem("streama-companion-hidden:42")).toBe("true");
    expect(queryEnabledValues().at(-1)).toBe(false);
    expect(subscriptionEnabledValues().at(-1)).toBe(false);

    unmount();
    render(<CompanionExperience />);
    expect(await screen.findByRole("button", { name: "Show your companion on this browser" })).not.toBeNull();
  });

  it("restores focus from Show companion to the remounted launcher", async () => {
    mocks.query.mockReturnValue(stateFor("lumina"));
    render(<CompanionExperience />);
    fireEvent.click(await screen.findByRole("button", { name: "Open Lumina companion" }));
    fireEvent.click(screen.getByRole("button", { name: "Hide in this browser" }));

    const showCompanion = await screen.findByRole("button", { name: "Show your companion on this browser" });
    await waitFor(() => expect(document.activeElement).toBe(showCompanion));
    fireEvent.click(showCompanion);

    const launcher = await screen.findByRole("button", { name: "Open Lumina companion" });
    await waitFor(() => expect(document.activeElement).toBe(launcher));
  });

  it("closes the expanded non-modal panel on Escape and returns focus to its launcher", async () => {
    mocks.query.mockReturnValue(stateFor("lumina"));
    render(<CompanionExperience />);
    const launcher = await screen.findByRole("button", { name: "Open Lumina companion" });
    fireEvent.click(launcher);
    const panel = await screen.findByRole("region", { name: "Lumina companion panel" });
    expect(panel.getAttribute("aria-modal")).toBeNull();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("region", { name: "Lumina companion panel" })).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(launcher));
  });

  it("restores quiet mode from this browser after the companion component remounts", async () => {
    mocks.query.mockReturnValue(stateFor("rhythmix", true));
    const firstMount = render(<CompanionExperience />);
    fireEvent.click(await screen.findByRole("button", { name: "Open Rhythmix companion" }));
    fireEvent.click(screen.getByRole("button", { name: "Quiet mode" }));
    expect(localStorage.getItem("streama-companion-quiet:42")).toBe("true");

    firstMount.unmount();
    render(<CompanionExperience />);
    const launcher = await screen.findByRole("button", { name: "Open Rhythmix companion" });
    expect(screen.queryByRole("button", { name: "Quiet mode" })).toBeNull();
    expect(document.querySelector(".streama-companion-roam")).toBeNull();
    expect(subscriptionEnabledValues().at(-1)).toBe(false);

    fireEvent.click(launcher);
    expect(screen.getByRole("button", { name: "Quiet on" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Quiet mode pauses ambient motion and route cues; your saved roaming choice is unchanged. Quiet and hide are saved only in this browser.")).not.toBeNull();
  });

  it("keeps the expanded panel inside a narrow viewport and moves focus into it", async () => {
    setViewport(320, 320);
    mocks.query.mockReturnValue(stateFor("lumina", false));
    render(<CompanionExperience />);
    const launcher = await screen.findByRole("button", { name: "Open Lumina companion" });

    fireEvent.click(launcher);
    const panel = await screen.findByRole("region", { name: "Lumina companion panel" });
    const close = screen.getByRole("button", { name: "Close companion panel" });
    await waitFor(() => expect(document.activeElement).toBe(close));
    expect(panel.className).toContain("w-[min(23rem,calc(100vw-2rem))]");
    expect(panel.className).toContain("max-h-[min(78dvh,calc(100dvh-6rem),42rem)]");
    expect(panel.parentElement?.className).toContain("right-4");
    expect(panel.parentElement?.className).toContain("bottom-4");
    expect(panel.parentElement?.className).toContain("max-w-[min(23rem,calc(100vw-2rem))]");
    expect(panel.parentElement?.className).not.toContain("left-[86%]");

    fireEvent.click(close);
    await waitFor(() => expect(document.activeElement).toBe(launcher));
  });

  it.each([
    [320, 768, "narrow-width"],
    [1024, 320, "short-height"],
  ])("pins the collapsed roaming launcher inside the viewport for %s by %s (%s)", async (width, height) => {
    setViewport(width, height);
    mocks.query.mockReturnValue(stateFor("rhythmix", true));
    render(<CompanionExperience />);
    const launcher = await screen.findByRole("button", { name: "Open Rhythmix companion" });
    await waitFor(() => expect(document.querySelector(".streama-companion-roam")).toBeNull());
    expect(launcher.parentElement?.className).toContain("bottom-24");
    expect(launcher.parentElement?.className).toContain("right-4");
    expect(launcher.parentElement?.className).toContain("max-w-[min(23rem,calc(100vw-2rem))]");
  });

  it("treats the migrated roaming-off state as still until an explicit mutation", async () => {
    mocks.query.mockReturnValue(stateFor("lumina", false));
    render(<CompanionExperience />);
    const launcher = await screen.findByRole("button", { name: "Open Lumina companion" });
    expect(document.querySelector(".streama-companion-roam")).toBeNull();
    fireEvent.click(launcher);
    fireEvent.click(screen.getByRole("button", { name: "Start roaming" }));
    expect(mocks.mutations.roaming.mutate).toHaveBeenCalledWith({ roamingEnabled: true });
  });

  it("pauses ambient roaming when the user switches to reduced motion", async () => {
    let onChange: (() => void) | undefined;
    let prefersReducedMotion = false;
    const mediaQuery = {
      get matches() { return prefersReducedMotion; },
      addEventListener: vi.fn((_event: string, listener: () => void) => { onChange = listener; }),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList;
    window.matchMedia = vi.fn().mockReturnValue(mediaQuery);
    mocks.query.mockReturnValue(stateFor("lumina", true));
    render(<CompanionExperience />);
    await screen.findByRole("button", { name: "Open Lumina companion" });
    expect(document.querySelector(".streama-companion-roam")).not.toBeNull();
    prefersReducedMotion = true;
    act(() => onChange?.());
    await waitFor(() => expect(document.querySelector(".streama-companion-roam")).toBeNull());
    const launcher = screen.getByRole("button", { name: "Open Lumina companion" });
    expect(launcher.parentElement?.className).toContain("bottom-24");
    expect(launcher.parentElement?.className).toContain("right-4");
  });
});

describe("distinct pet identity across the global experience", () => {
  it.each(COMPANION_TYPES)("renders %s using its saved avatar, style, skill, and route cue", async petType => {
    mocks.query.mockReturnValue(stateFor(petType));
    render(<CompanionExperience />);
    const definition = COMPANION_LABELS[petType];
    fireEvent.click(await screen.findByRole("button", { name: `Open ${definition.label} companion` }));
    expect(screen.getByText(`${definition.label} · ${definition.skillLabel}`)).not.toBeNull();
    expect(screen.getByText("Discover", { exact: true })).not.toBeNull();
    expect(screen.getByText(getCompanionRouteCue(petType, "discover").message)).not.toBeNull();
    const orb = document.querySelector(`[data-pet-type="${petType}"]`);
    expect(orb).not.toBeNull();
    expect(orb?.querySelector("img")?.getAttribute("src")).toBe(COMPANION_PRESENCE_VISUALS[petType].avatar);
    expect(orb?.className).toContain(COMPANION_PRESENCE_VISUALS[petType].tint);
    expect(orb?.className).toContain(COMPANION_PRESENCE_VISUALS[petType].motionClass);
    expect(COMPANION_PET_REACTIONS[petType].length).toBeGreaterThan(0);
  });

  it("sends only a fixed route category to guidance and interaction, never the raw path", async () => {
    mocks.location = "/playlists/private-list-id?token=do-not-send";
    mocks.query.mockReturnValue(stateFor("rhythmix"));
    render(<CompanionExperience />);
    fireEvent.click(await screen.findByRole("button", { name: "Open Rhythmix companion" }));
    fireEvent.click(screen.getByRole("button", { name: "Skill guide" }));
    expect(mocks.mutations.guide.mutate).toHaveBeenCalledWith({ routeCategory: "playlists" });
    fireEvent.click(screen.getByRole("button", { name: "Give a pat" }));
    expect(mocks.mutations.interact.mutate).toHaveBeenCalledWith({ interactionType: "pet", route: "playlists" });
    expect(JSON.stringify(mocks.mutations.guide.mutate.mock.calls)).not.toContain("private-list-id");
    expect(JSON.stringify(mocks.mutations.interact.mutate.mock.calls)).not.toContain("do-not-send");
  });
});
