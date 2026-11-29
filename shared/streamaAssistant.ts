export const STREAMA_ASSISTANT_ROUTE_CATEGORIES = [
  "discover",
  "music",
  "video",
  "podcast",
  "social",
  "library",
  "settings",
  "general",
] as const;

export type StreamaAssistantRouteCategory = (typeof STREAMA_ASSISTANT_ROUTE_CATEGORIES)[number];

export const STREAMA_ASSISTANT_RESPONSE_STYLES = ["concise", "balanced", "detailed"] as const;
export type StreamaAssistantResponseStyle = (typeof STREAMA_ASSISTANT_RESPONSE_STYLES)[number];

export const STREAMA_ASSISTANT_DESTINATIONS: Record<StreamaAssistantRouteCategory, { path: string; label: string }> = {
  discover: { path: "/discover", label: "Open Discover" },
  music: { path: "/music", label: "Open Music" },
  video: { path: "/videos", label: "Open Videos" },
  podcast: { path: "/podcasts", label: "Open Podcasts" },
  social: { path: "/social", label: "Open Social" },
  library: { path: "/playlists", label: "Open Playlists" },
  settings: { path: "/settings", label: "Open Settings" },
  general: { path: "/advanced-search", label: "Open Search" },
};
