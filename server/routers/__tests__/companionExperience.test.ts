import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Evo companion integration", () => {
  const schema = projectFile("drizzle/schema.ts");
  const service = projectFile("server/services/companionService.ts");
  const router = projectFile("server/routers/companion.ts");
  const overlay = projectFile("client/src/components/CompanionExperience.tsx");
  const likedSongsRouter = projectFile("server/routers/likedSongs.ts");
  const playlistRouter = projectFile("server/routers/playlist.ts");
  const socialRouter = projectFile("server/routers/social.ts");
  const streamingRouter = projectFile("server/routers/streaming.ts");
  const companionDashboard = projectFile("client/src/pages/CompanionDashboard.tsx");
  const app = projectFile("client/src/App.tsx");
  const navigation = projectFile("client/src/components/YouTubeLayout.tsx");
  const companionDefinitions = projectFile("shared/companion.ts");
  const realtimeHook = projectFile("client/src/hooks/useRealtimeSubscription.ts");

  it("persists one companion, progress tracks, and an append-only interaction ledger", () => {
    expect(schema).toContain('mysqlTable("user_companions"');
    expect(schema).toContain('userId: int("userId").notNull().unique()');
    expect(schema).toContain('mysqlTable("companion_skill_progress"');
    expect(schema).toContain('mysqlTable("companion_interactions"');
  });

  it("keeps progression server-owned and emits user-scoped companion updates", () => {
    expect(service).toContain("recordCompanionInteraction");
    expect(service).toContain("EXPERIENCE_BY_INTERACTION");
    expect(service).toContain("SKILL_INTERACTIONS");
    expect(service).toContain("realtimeManager.sendToUser(String(userId)");
    expect(service).not.toContain("localStorage.setItem");
  });

  it("keeps AI companion prompts server-side with a constrained safety role", () => {
    expect(service).toContain('import { invokeLLM } from "../_core/llm"');
    expect(service).toContain("Never claim access to private data");
    expect(service).toContain("never make purchases, messages, invitations, or queue changes");
    expect(overlay).not.toContain("invokeLLM");
    expect(service).toContain("getCompanionSkillGuidance");
    expect(service).toContain("You have no access to personal data, playlists, chats, payments, or other users");
    expect(service).toContain("The user remains in control");
  });

  it("requires authentication and limits client-originated progression actions", () => {
    expect(router).toContain("getState: protectedProcedure.query");
    expect(router).toContain('const clientInteractions = ["pet", "reflection_requested"] as const');
    expect(router).toContain("z.enum(clientInteractions)");
  });

  it("provides explicit onboarding, reduced-motion support, and a user-controlled roaming toggle", () => {
    expect(overlay).toContain("Choose a companion for your journey.");
    expect(overlay).toContain("prefers-reduced-motion: reduce");
    expect(overlay).toContain("Pause roaming");
    expect(overlay).toContain("Enable roaming");
    expect(overlay).toContain("You stay in control of every suggestion");
    expect(overlay).toContain("streama-companion-lumina");
    expect(overlay).toContain("streama-companion-rhythmix");
  });

  it("lets companions roam with bounded CSS movement while pausing for accessibility and interaction", () => {
    expect(overlay).toContain("const roamingClass = companion?.roamingEnabled && !reducedMotion && !expanded");
    expect(overlay).toContain("streama-companion-roam");
    expect(overlay).toContain("prefers-reduced-motion: reduce");
    expect(overlay).not.toContain("window.setInterval");
    expect(overlay).not.toContain("window.setTimeout");
    expect(overlay).not.toContain("Math.random()");
    expect(overlay).toContain("transition-transform duration-300");
  });

  it("derives visible companion evolution from server-owned levels", () => {
    expect(companionDefinitions).toContain("COMPANION_EVOLUTION_STAGES");
    expect(companionDefinitions).toContain("getCompanionEvolution");
    expect(companionDefinitions).toContain('label: "Legend"');
    expect(overlay).toContain("getCompanionEvolution");
    expect(companionDashboard).toContain("getCompanionEvolution");
    expect(companionDashboard).toContain("evolution milestone");
  });

  it("refreshes companion state only from authorized user-scoped realtime progression events", () => {
    expect(realtimeHook).toContain("CompanionRealtimeUpdate");
    expect(overlay).toContain("useRealtimeSubscription");
    expect(overlay).toContain('channels: user?.id ? [`user:${user.id}`] : []');
    expect(overlay).toContain("liveFeedback");
    expect(overlay).toContain("utils.companion.getState.invalidate");
  });

  it("suppresses the companion overlay on payment, subscription, and OAuth callback routes", () => {
    expect(overlay).toContain("isSensitiveRoute");
    expect(overlay).toContain('"/checkout"');
    expect(overlay).toContain('"/stripe-checkout"');
    expect(overlay).toContain('"/payment-success"');
    expect(overlay).toContain('"/subscription-manager"');
    expect(overlay).toContain('"/oauth-callback"');
    expect(overlay).toContain("if (!isAuthenticated || isSensitiveRoute) return null");
  });

  it("offers pet-specific growth goals without taking autonomous actions", () => {
    expect(companionDefinitions).toContain("COMPANION_GROWTH_GOALS");
    expect(companionDefinitions).toContain('href: "/discover"');
    expect(companionDefinitions).toContain('href: "/watch-party"');
    expect(companionDashboard).toContain("Optional growth goal");
    expect(companionDashboard).toContain("growthGoal.actionLabel");
    expect(companionDashboard).toContain("href={growthGoal.href}");
  });

  it("requires a member confirmation before companion guidance navigates to a server-allowlisted destination", () => {
    expect(companionDefinitions).toContain("COMPANION_NAVIGATION_DESTINATIONS");
    expect(service).toContain("COMPANION_NAVIGATION_DESTINATIONS[routeCategory]");
    expect(service).toContain("Never initiate an action");
    expect(overlay).toContain("navigate(guidance.destination.path)");
    expect(overlay).toContain("Only opens after you choose it.");
  });

  it("clearly reports companion model fallback and mutation failures through the live status region", () => {
    expect(overlay).toContain("The live companion model is unavailable, so a safe fallback response was used.");
    expect(overlay).toContain("The live companion model is unavailable, so a safe fallback guide was used.");
    expect(overlay).toContain("Your companion could not answer right now. Please try again.");
    expect(overlay).toContain("Your companion's roaming setting could not be updated. Please try again.");
    expect(overlay).toContain('role="status"');
  });

  it("keeps Echoform reflection explicit, private, and tied to the trusted reflection interaction", () => {
    const companionRouter = readFileSync(resolve(process.cwd(), "server/routers/companion.ts"), "utf8");
    const listeningHistory = readFileSync(resolve(process.cwd(), "client/src/pages/ListeningHistory.tsx"), "utf8");
    expect(companionRouter).toContain("reflect: protectedProcedure");
    expect(companionRouter).toContain('"reflection_requested"');
    expect(companionRouter).toContain('source: "explicit_reflection"');
    expect(listeningHistory).toContain("Reflect with Echoform");
    expect(listeningHistory).toContain("reflectionMutation.mutate()");
    expect(service).toContain("reflection_requested: 60_000");
    expect(service).toContain('echo_memory: ["reflection_requested"]');
  });

  it("awards pet-specific progression only from trusted feature mutations", () => {
    expect(likedSongsRouter).toContain('recordCompanionInteraction(ctx.user.id, "liked_song"');
    expect(playlistRouter).toContain('recordCompanionInteraction(ctx.user.id, "playlist_updated"');
    expect(socialRouter).toContain("available: false");
    expect(socialRouter).not.toContain('recordCompanionInteraction(ctx.user.id, "group_activity"');
    expect(streamingRouter).toContain('recordCompanionInteraction(ctx.user.id, "watch_party"');
    expect(service).toContain("INTERACTION_COOLDOWN_MS");
    expect(service).toContain("getActiveCompanionSkill(state.companion.petType as CompanionType, state.skills)");
    expect(service).not.toContain("const skill = state.skills[0]");
    expect(playlistRouter).toContain("Playlist not found or access denied");
  });

  it("provides a dedicated dashboard for companion growth and settings", () => {
    expect(app).toContain('const CompanionDashboard = lazy(() => import("@/pages/CompanionDashboard"))');
    expect(app).toContain('path="/companion" component={CompanionDashboard}');
    expect(navigation).toContain("label: 'My Companion'");
    expect(companionDashboard).toContain("Recent companion activity");
    expect(companionDashboard).toContain("Pause roaming");
    expect(companionDashboard).toContain("Skill progress");
    expect(companionDashboard).toContain("Make your companion yours");
    expect(companionDashboard).toContain("Save companion preferences");
    expect(companionDashboard).toContain("AURA_CLASSES");
    expect(overlay).toContain("auraRing");
    expect(overlay).toContain("auraClassFor");
    expect(router).toContain("updateProfile: protectedProcedure");
    expect(service).toContain("updateCompanionProfile");
    expect(router).toContain("guide: protectedProcedure");
    expect(overlay).toContain("Skill guide");
    expect(companionDashboard).toContain("Ask ${companion.displayName} for a skill guide");
  });
});
