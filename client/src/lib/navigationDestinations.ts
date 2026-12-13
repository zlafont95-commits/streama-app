/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama), a proprietary music streaming
 * platform. Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License and usage terms:
 * - Use is limited to an authorized Streama build, deployment, validation, or
 *   internal review workflow.
 * - No copying, redistribution, sublicensing, resale, or derivative use is
 *   permitted without prior written permission from Zachary Lafontaine.
 * - This source does not authorize external provider, payment, NFT, wallet,
 *   marketplace, deployment, or gameplay-outcome activation beyond its own
 *   explicitly fail-closed contracts.
 *
 * Licensing inquiries: zlafont95@gmail.com
 */

/** Stable, listener-first shortcuts; the feature menu retains the complete route inventory. */
export const MOBILE_PRIMARY_DESTINATIONS = [
  { id: "home", label: "Home", route: "/", activePaths: ["/"] },
  { id: "discover", label: "Discover", route: "/discover", activePaths: ["/discover", "/explore", "/genre-explorer", "/mood-playlists", "/new-releases", "/trending"] },
  { id: "library", label: "Library", route: "/playlists", activePaths: ["/playlists", "/liked-songs", "/listening-history", "/history", "/playlist-library"] },
  { id: "together", label: "Together", route: "/social-hub", activePaths: ["/social-hub", "/watch-party", "/music-queue", "/streaming-groups", "/friends", "/friend-sync"] },
] as const;
