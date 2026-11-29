/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../../..");
const breadcrumb = readFileSync(resolve(root, "client/src/components/BreadcrumbNavigation.tsx"), "utf8");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");
const navigation = readFileSync(resolve(root, "client/src/contexts/NavigationContext.tsx"), "utf8");
const layout = readFileSync(resolve(root, "client/src/components/YouTubeLayout.tsx"), "utf8");
const search = readFileSync(resolve(root, "client/src/components/RealtimeSearchBar.tsx"), "utf8");

describe("shared navigation accessibility", () => {
  it("renders an accessible breadcrumb with a real home escape path", () => {
    expect(breadcrumb).toContain('aria-label="Breadcrumb"');
    expect(breadcrumb).toContain('<Link href="/"');
    expect(breadcrumb).toContain('aria-current="page"');
    expect(breadcrumb).toContain("getBreadcrumbLabel");
  });

  it("provides centralized in-app route history with an explicit Home fallback", () => {
    expect(breadcrumb).toContain('aria-label={canGoBack ? "Go back to the previous page" : "Return to Home"}');
    expect(breadcrumb).toContain("useNavigation");
    expect(breadcrumb).toContain("onClick={goBack}");
    expect(navigation).toContain("setPreviousPath(lastPath.current)");
    expect(navigation).toContain('navigate(previousPath && previousPath !== currentPath ? previousPath : "/")');
    expect(navigation).not.toContain("localStorage");
    expect(app).toContain("<NavigationProvider>");
  });

  it("opens the existing live search with Ctrl/Cmd+K rather than duplicating a search flow", () => {
    expect(layout).toContain("OPEN_STREAMA_SEARCH_EVENT");
    expect(layout).toContain("event.key.toLowerCase() === 'k'");
    expect(layout).toContain("window.dispatchEvent(new Event(OPEN_STREAMA_SEARCH_EVENT))");
    expect(search).toContain("window.addEventListener(OPEN_STREAMA_SEARCH_EVENT, openSearch)");
    expect(search).toContain('aria-keyshortcuts="Control+K Meta+K"');
  });
});
