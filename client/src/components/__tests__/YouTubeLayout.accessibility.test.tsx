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

// @vitest-environment jsdom
import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import YouTubeLayout from "../YouTubeLayout";

const mocks = vi.hoisted(() => ({
  auth: {
    user: { name: "Test Member", navigationAccess: { admin: false, owner: false } },
    isAuthenticated: true,
    loading: false,
  },
}));

vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({ ...mocks.auth, logout: vi.fn() }),
}));

vi.mock("@/const", () => ({ getLoginUrl: () => "/login" }));

vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ notifications: { getUnreadCount: { invalidate: vi.fn() } } }),
    presence: {
      getSettings: { useQuery: () => ({ data: { visibility: "private" } }) },
      heartbeat: { useMutation: () => ({ mutate: vi.fn() }) },
    },
    notifications: { getUnreadCount: { useQuery: () => ({ data: 0 }) } },
  },
}));

vi.mock("@/hooks/useSwipeNavigation", () => ({
  useSwipeNavigation: () => ({
    swipeDirection: null,
    onTouchStart: vi.fn(),
    onTouchEnd: vi.fn(),
    onTouchCancel: vi.fn(),
    canSwipe: false,
  }),
}));

vi.mock("@/hooks/useRealtimeSubscription", () => ({ useRealtimeSubscription: vi.fn() }));
vi.mock("../RealtimeSearchBar", () => ({
  RealtimeSearchBar: () => null,
  OPEN_STREAMA_SEARCH_EVENT: "streama:open-search",
}));
vi.mock("../BreadcrumbNavigation", () => ({ default: () => null }));
vi.mock("sonner", () => ({ toast: { message: vi.fn() } }));

function renderWithMemoryLocation(path: string) {
  const location = memoryLocation({ path, record: true });
  const view = render(
    <Router hook={location.hook}>
      <YouTubeLayout><h1>Test page</h1></YouTubeLayout>
    </Router>,
  );
  return { ...view, ...location };
}

function openTrigger() {
  return screen.getByRole("button", { name: "Open feature menu" });
}

beforeEach(() => {
  mocks.auth.user = { name: "Test Member", navigationAccess: { admin: false, owner: false } };
  mocks.auth.isAuthenticated = true;
  mocks.auth.loading = false;
  window.history.replaceState({}, "", "/");
});

afterEach(() => cleanup());

describe("mobile feature navigation disclosure accessibility", () => {
  it("is intentionally nonmodal and follows normal Tab and Shift+Tab order", async () => {
    const user = userEvent.setup();
    renderWithMemoryLocation("/memecards");

    await user.click(openTrigger());
    const drawer = screen.getByRole("complementary", { name: "All features" });
    const search = screen.getByRole("textbox", { name: "Find a feature" });

    expect(drawer.tagName).toBe("ASIDE");
    expect(drawer.getAttribute("role")).toBeNull();
    expect(drawer.getAttribute("aria-modal")).toBeNull();
    expect(document.getElementById("streama-main-content")?.hasAttribute("inert")).toBe(false);
    expect(document.querySelector('nav[aria-label="Main navigation"]')?.hasAttribute("inert")).toBe(false);
    await waitFor(() => expect(document.activeElement).toBe(search));

    const closePanel = screen.getByRole("button", { name: "Close feature navigation panel" });
    const backdrop = screen.getByRole("button", { name: "Close feature menu backdrop" });
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(closePanel);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(backdrop);
    await user.tab();
    expect(document.activeElement).toBe(closePanel);

    const sidebarButtons = drawer.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
    const lastSidebarControl = sidebarButtons.item(sidebarButtons.length - 1);
    expect(lastSidebarControl).toBeTruthy();
    lastSidebarControl.focus();
    await user.tab();
    expect(drawer.contains(document.activeElement)).toBe(false);
  });

  it("closes on Escape and restores focus to the exact opening trigger", async () => {
    const user = userEvent.setup();
    renderWithMemoryLocation("/memecards");
    const trigger = openTrigger();

    await user.click(trigger);
    await user.keyboard("{Escape}");

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });

  it("restores focus to the bottom navigation trigger that opened the disclosure", async () => {
    const user = userEvent.setup();
    renderWithMemoryLocation("/memecards");
    const trigger = screen.getByRole("button", { name: "More" });

    await user.click(trigger);
    await user.keyboard("{Escape}");

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });

  it("closes from the backdrop and restores focus to its opener", async () => {
    const user = userEvent.setup();
    renderWithMemoryLocation("/memecards");
    const trigger = openTrigger();

    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Close feature menu backdrop" }));

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });

  it("moves focus to main content after a feature link is selected", async () => {
    const user = userEvent.setup();
    const { history } = renderWithMemoryLocation("/memecards");
    await user.click(openTrigger());
    await user.click(screen.getByRole("link", { name: "Music" }));

    const main = document.getElementById("streama-main-content");
    await waitFor(() => expect(document.activeElement).toBe(main));
    expect(history[history.length - 1]).toBe("/music");
    expect(openTrigger().getAttribute("aria-expanded")).toBe("false");
  });

  it("closes and focuses main after browser Back while the disclosure is open", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/memecards");
    render(
      <Router>
        <YouTubeLayout><h1>Test page</h1></YouTubeLayout>
      </Router>,
    );

    await user.click(openTrigger());
    await user.click(screen.getByRole("link", { name: "Music" }));
    await waitFor(() => expect(window.location.pathname).toBe("/music"));
    await user.click(openTrigger());
    window.history.back();

    await waitFor(() => expect(window.location.pathname).toBe("/memecards"));
    await waitFor(() => expect(openTrigger().getAttribute("aria-expanded")).toBe("false"));
    expect(document.activeElement).toBe(document.getElementById("streama-main-content"));
  });

  it("auto-expands the accessible section containing an active administrator route", async () => {
    mocks.auth.user = { name: "Admin", navigationAccess: { admin: true, owner: false } };
    renderWithMemoryLocation("/admin/users");

    const section = await screen.findByRole("button", { name: "ADMINISTRATION" });
    expect(section.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "User Management" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "OWNER CONTROLS" })).toBeNull();
  });

  it("auto-expands owner controls only for an owner account", async () => {
    mocks.auth.user = { name: "Owner", navigationAccess: { admin: false, owner: true } };
    renderWithMemoryLocation("/admin/external-services");

    const section = await screen.findByRole("button", { name: "OWNER CONTROLS" });
    expect(section.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "External Service Status" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "ADMINISTRATION" })).toBeNull();
  });
});
