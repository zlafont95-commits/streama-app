import {
  COMPANION_TYPES,
  type CompanionRouteCategory,
  type CompanionType,
} from "@shared/companion";

export const COMPANION_PRESENCE_VISUALS: Record<
  CompanionType,
  { avatar: string; tint: string; aura: string; motionClass: string }
> = {
  lumina: {
    avatar: "/manus-storage/streama-companion-lumina_e0d3436d.png",
    tint: "from-fuchsia-500 to-violet-500",
    aura: "ring-violet-200/80 shadow-violet-400/35",
    motionClass: "streama-companion-motion-lumina",
  },
  rhythmix: {
    avatar: "/manus-storage/streama-companion-rhythmix_de1e881c.png",
    tint: "from-cyan-400 to-blue-600",
    aura: "ring-cyan-200/80 shadow-cyan-400/35",
    motionClass: "streama-companion-motion-rhythmix",
  },
  sonicwing: {
    avatar: "/manus-storage/streama-companion-sonicwing_9e21188d.png",
    tint: "from-orange-400 to-rose-500",
    aura: "ring-rose-200/80 shadow-rose-400/35",
    motionClass: "streama-companion-motion-sonicwing",
  },
  harmonia: {
    avatar: "/manus-storage/streama-companion-harmonia_ae7e235c.png",
    tint: "from-emerald-400 to-teal-600",
    aura: "ring-emerald-200/80 shadow-emerald-400/35",
    motionClass: "streama-companion-motion-harmonia",
  },
  echoform: {
    avatar: "/manus-storage/streama-companion-echoform_9d91abb8.png",
    tint: "from-indigo-400 to-slate-600",
    aura: "ring-amber-200/80 shadow-amber-400/35",
    motionClass: "streama-companion-motion-echoform",
  },
};

export const COMPANION_ROUTE_LABELS: Record<CompanionRouteCategory, string> = {
  discover: "Discover",
  playlists: "Your library",
  watch_party: "Shared listening",
  social: "Community",
  rewards: "Milestones",
  history: "Listening memories",
  general: "StreamPoint",
};

/**
 * These canonical SPA routes can contain payment, identity, credentials, private
 * communications, personal history, or privileged operational data. Both global
 * AI overlays disable account-state queries and realtime subscriptions here.
 * Informational products, pricing, public rewards, member creator submissions,
 * push-notification settings, and the static playlist-import explainer remain usable.
 */
export const AI_OVERLAY_SENSITIVE_ROUTE_PREFIXES = [
  "/account",
  "/settings",
  "/privacy",
  "/profile",
  "/notifications",
  "/checkout",
  "/stripe-checkout",
  "/payment/success",
  "/payment-history",
  "/payment-analytics",
  "/subscription",
  "/subscription-info",
  "/api-keys",
  "/oauth/callback",
  "/oauth-connections",
  "/integrations",
  "/platform-connections",
  "/social-apps",
  "/cross-app",
  "/connectivity-hub",
  "/license",
  "/admin",
  "/ipfs-upload",
  "/mass-invite",
  "/gift-points",
  "/messages",
  "/chat",
  "/live-chat",
  "/video-chat",
  "/unified-messaging",
  "/group-chat",
  "/cross-platform-chat",
  "/group-invites",
  "/video-invites",
  "/watch-party",
  "/streaming-groups",
  "/companion/multiplayer",
  "/companion/collectible",
  "/memecards",
  "/music-queue",
  "/liked-songs",
  "/analytics",
  "/live-metrics",
  "/listening-history",
  "/history",
  "/listening-activity",
  "/active-users",
  "/friend-sync",
  "/friends",
] as const;

const ROUTES_BY_CATEGORY: ReadonlyArray<readonly [CompanionRouteCategory, readonly string[]]> = [
  ["playlists", ["/playlists", "/playlist-library", "/playlist-import", "/liked-songs", "/music-queue"]],
  ["watch_party", ["/watch-party", "/streaming-groups", "/dj-mode", "/video-invites"]],
  ["social", ["/social-feed", "/social-hub", "/friends", "/friend-sync", "/group-invites", "/active-users"]],
  ["rewards", ["/rewards", "/points", "/points-dashboard", "/points-advanced", "/tasks", "/achievements", "/referrals", "/gift-points"]],
  ["history", ["/listening-history", "/history", "/listening-activity", "/analytics"]],
  ["discover", ["/discover", "/search", "/music", "/videos", "/podcasts", "/explore", "/genre-explorer", "/mood-playlists", "/new-releases", "/trending"]],
];

const ROUTE_CUES: Record<CompanionType, Record<CompanionRouteCategory, string>> = {
  lumina: {
    discover: "A fresh trail could start here; I can help you explore at your pace.",
    playlists: "We can follow a thread of music you may want to return to.",
    watch_party: "I can bring a spark to a shared music moment when you choose.",
    social: "I can keep the conversation open to gentle new discoveries.",
    rewards: "No milestone needs to rush you; curiosity can lead.",
    history: "If you choose, we can reflect on a listening moment together.",
    general: "Whenever you are ready, I can help you find your next sound.",
  },
  rhythmix: {
    discover: "Let's find a new sound for the mood you choose.",
    playlists: "I can help shape a queue with a smoother flow.",
    watch_party: "We can find a beat everyone can meet in.",
    social: "I'll keep the rhythm light so everyone can join at their pace.",
    rewards: "Enjoy each milestone in your own time; the flow is yours.",
    history: "When you choose, we can revisit a moment at your pace.",
    general: "Ready when you are; we can find a comfortable listening rhythm.",
  },
  sonicwing: {
    discover: "Let's scout a new sound for a shared moment you choose.",
    playlists: "I can help set a lively soundtrack whenever you are ready.",
    watch_party: "The next shared moment is yours to start.",
    social: "I can bring a playful spark, only if you invite it.",
    rewards: "Celebrate at your own pace; I'll keep the energy kind.",
    history: "If you choose to reflect, we can keep it light and private.",
    general: "Let's keep an eye out for something fun, whenever you say go.",
  },
  harmonia: {
    discover: "A little curiosity can make room for everyone's taste.",
    playlists: "We can shape a flow that leaves room for every voice.",
    watch_party: "A shared moment works best when everyone can opt in.",
    social: "I'll help keep the circle welcoming, at your pace.",
    rewards: "Small milestones can be shared without any pressure.",
    history: "Your reflections stay your choice; there is no need to share.",
    general: "I can help make the next moment feel welcoming and balanced.",
  },
  echoform: {
    discover: "New sounds can become memories when you decide to keep them.",
    playlists: "A playlist can hold a feeling; I can help tend its flow.",
    watch_party: "A shared moment can stay yours to remember, if you choose.",
    social: "I can make room for a quieter, thoughtful next step.",
    rewards: "Celebrate only what feels meaningful to you.",
    history: "Your listening history stays yours; reflecting is always your choice.",
    general: "When you are ready, I can help revisit a musical feeling.",
  },
};

export const COMPANION_PET_REACTIONS: Record<CompanionType, string> = {
  lumina: "A soft glimmer answers your pat.",
  rhythmix: "A little beat answers your pat.",
  sonicwing: "A bright wing-flick answers your pat.",
  harmonia: "A warm ripple answers your pat.",
  echoform: "A quiet echo answers your pat.",
};

export function isCompanionType(value: string): value is CompanionType {
  return (COMPANION_TYPES as readonly string[]).includes(value);
}

function normalizePathname(pathname: string) {
  let withoutSearchOrHash = pathname.split(/[?#]/, 1)[0] ?? "/";
  try {
    withoutSearchOrHash = decodeURIComponent(withoutSearchOrHash);
  } catch {
    // Keep malformed percent-encoding literal; it cannot match a protected route.
  }
  const segments = withoutSearchOrHash.replaceAll("\\", "/").split("/").filter(Boolean);
  return segments.length ? `/${segments.join("/").toLowerCase()}` : "/";
}

function matchesRoutePrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isGlobalAiOverlaySensitiveRoute(pathname: string) {
  const normalized = normalizePathname(pathname);
  return AI_OVERLAY_SENSITIVE_ROUTE_PREFIXES.some(prefix => matchesRoutePrefix(normalized, prefix));
}

/** Return only a fixed category; never forward a URL, title, query, or page data. */
export function getCompanionRouteCategory(pathname: string): CompanionRouteCategory {
  const normalized = normalizePathname(pathname);
  if (isGlobalAiOverlaySensitiveRoute(normalized)) return "general";

  for (const [category, routes] of ROUTES_BY_CATEGORY) {
    if (routes.some(route => matchesRoutePrefix(normalized, route))) return category;
  }
  return "general";
}

export function getCompanionRouteCue(petType: CompanionType, category: CompanionRouteCategory) {
  return {
    label: COMPANION_ROUTE_LABELS[category],
    message: ROUTE_CUES[petType][category],
  };
}

export type CompanionPresenceState = "loading" | "error" | "onboarding" | "deferred" | "hidden" | "active";

export function getCompanionPresenceState(input: {
  hasCompanion: boolean;
  hasLoaded: boolean;
  isLoading: boolean;
  isError: boolean;
  deferred: boolean;
  hidden: boolean;
}): CompanionPresenceState {
  if (input.hidden) return "hidden";
  if (input.hasCompanion) return "active";
  if (input.isLoading || !input.hasLoaded) return "loading";
  if (input.isError) return "error";
  return input.deferred ? "deferred" : "onboarding";
}
