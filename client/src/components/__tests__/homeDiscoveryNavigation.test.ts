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

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import HomeFeatureLaunchpad from "../HomeFeatureLaunchpad";
import { MOBILE_PRIMARY_DESTINATIONS } from "../../lib/navigationDestinations";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const app = read("client/src/App.tsx");
const routes = new Set([...app.matchAll(/<Route\s+path="([^"]+)"/g)].map(match => match[1]));
const markup = renderToStaticMarkup(React.createElement(Router, { ssrPath: "/" }, React.createElement(HomeFeatureLaunchpad)));
const shell = read("client/src/components/YouTubeLayout.tsx");

describe("intent-based home and navigation", () => {
  it("renders direct actions only to real mounted features", () => {
    const links = [...markup.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
    expect(links.length).toBeGreaterThan(5);
    links.forEach(path => expect(routes.has(path), path).toBe(true));
    ["/discover", "/watch-party", "/music-queue", "/creator-catalog"].forEach(path => expect(links).toContain(path));
    expect(markup).not.toContain("<button");
  });

  it("separates listening, shared spaces and rights-safe creator submissions", () => {
    ["Listen", "Together", "Create", "Watch parties", "Shared queue"].forEach(label => expect(markup).toContain(label));
    expect(markup).toContain("sharing controls before inviting anyone");
    expect(markup).toContain("rights to share");
    expect(markup).toContain("private until approved");
  });

  it("offers saved/history links without fabricating a resume or recommendation state", () => {
    ["/playlists", "/liked-songs", "/listening-history"].forEach(path => expect(markup).toContain(`href="${path}"`));
    expect(markup).toContain('aria-label="Your library shortcuts"');
    expect(markup).not.toMatch(/resume playback|picked for you|trending now|autoplay/i);
  });

  it("keeps four labelled primary mobile routes plus an explicit More disclosure", () => {
    expect(MOBILE_PRIMARY_DESTINATIONS.map(item => item.label)).toEqual(["Home", "Discover", "Library", "Together"]);
    MOBILE_PRIMARY_DESTINATIONS.forEach(item => {
      expect(routes.has(item.route), item.route).toBe(true);
      item.activePaths.forEach(path => expect(routes.has(path), path).toBe(true));
    });
    expect(shell).toContain("MOBILE_PRIMARY_DESTINATIONS.map");
    expect(shell).toContain('aria-label="Mobile navigation"');
    expect(shell).toContain(">More</span>");
    expect(shell).toContain('aria-controls="streama-feature-navigation"');
  });

  it("names icon controls and exposes disclosure, current-page and keyboard escape state", () => {
    ["Open search", "Open your account", "Log out", "Find a feature", "Clear feature search"].forEach(label => expect(shell).toContain(`aria-label="${label}"`));
    expect(shell).toContain("aria-expanded={sidebarOpen}");
    expect(shell).toContain("aria-current={isActive ? 'page' : undefined}");
    expect(shell).toContain("event.key !== 'Escape'");
    expect(shell).toContain("featureMenuTrigger.current?.focus()");
    expect(shell).toContain("invisible -translate-x-full md:visible md:translate-x-0");
    expect(shell).not.toContain("opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100");
  });

  it("provides visible focus and a real skip target without weakening motion safeguards", () => {
    const css = read("client/src/index.css");
    expect(shell).toContain('href="#streama-main-content"');
    expect(shell).toContain('id="streama-main-content"');
    expect(css).toContain(".streama-app-shell :where(a, button, input, select, textarea, [tabindex]):focus-visible");
    expect(css).toContain(".streama-skip-link:focus-visible");
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(shell).toContain("min-h-12 min-w-14");
    expect(shell).toContain("min-h-8 min-w-8");
  });

  it("preserves explicit black text on bright primary actions in the pale-text remap", () => {
    const css = read("client/src/index.css");
    expect(css).toContain('[class*="text-"][class*="-50"]:not([class~="text-black"])');
    expect(css).toContain('[class*="text-"][class*="-100"]:not([class~="text-black"])');
    expect(css).toContain('[class*="text-"][class*="-200"]:not([class~="text-black"])');
  });

  it("does not show zero catalog counts while requests are loading or failed", () => {
    const home = read("client/src/pages/Home.tsx");
    expect(home).toContain('tracks.isSuccess ? trackItems.length : "—"');
    expect(home).toContain('playlists.isSuccess ? playlistItems.length : "—"');
    expect(home).toContain('videos.isSuccess ? videoItems.length : "—"');
    expect(home).toContain("No published track catalog is available yet.");
    expect(home).toContain("tracks.isError ? <ErrorSection>");
  });
});
