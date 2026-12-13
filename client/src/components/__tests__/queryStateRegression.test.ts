/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = (name: string) =>
  readFileSync(resolve(process.cwd(), `client/src/pages/${name}.tsx`), "utf8");
const app = readFileSync(resolve(process.cwd(), "client/src/App.tsx"), "utf8");

describe("query-state regressions on catalog and social pages", () => {
  it("keeps Discover loading, partial-error, and successful-empty states distinct", () => {
    const source = page("Discover");
    expect(source).toContain("error: tracksError");
    expect(source).toContain("error: videosError");
    expect(source).toContain("error: podcastsError");
    expect(source).toContain("const hasError = errors.length > 0");
    expect(source).toContain("Some published content could not be loaded");
    expect(source).toContain(
      "Showing the results that were loaded successfully."
    );
    expect(source).toContain(
      "A successful empty catalogue is shown only when all three sources finish without errors."
    );
    expect(source).toContain("No published content is available yet.");
  });

  it("does not call a failed playlist query a true empty playlist collection", () => {
    for (const name of ["Music", "Videos"]) {
      const source = page(name);
      expect(source).toContain(
        "const playlistsQuery = trpc.playlist.getAll.useQuery(undefined, { staleTime: 30_000 })"
      );
      expect(source).toContain("playlistsQuery.isLoading");
      expect(source).toContain("playlistsQuery.isError && !playlists.length");
      expect(source).toContain(
        "Could not refresh playlists. Showing the available playlists already loaded."
      );
      expect(source).toContain(
        "Create a playlist first, then return to save this approved"
      );
    }
  });

  it("distinguishes Watch Party room loading, failures, unselected rooms, and successful empty lists", () => {
    const source = page("WatchParty");
    expect(source).toContain("mine.isLoading");
    expect(source).toContain("mine.isError");
    expect(source).toContain("publicRooms.isLoading");
    expect(source).toContain("publicRooms.isError");
    expect(source).toContain("room.isLoading");
    expect(source).toContain("room.isError");
    expect(source).toContain("selectedPartyId === null");
    expect(source).toContain("No rooms yet.");
    expect(source).toContain("No public rooms right now.");
    expect(source).toContain("Join explicitly");
    expect(source).toContain("enabled: selectedPartyId !== null");
  });

  it("provides per-query loading and failure states for every Friend Sync collection", () => {
    const source = page("FriendSync");
    for (const collection of [
      "incoming",
      "friends",
      "following",
      "blocked",
      "reports",
    ]) {
      expect(source).toContain(`${collection}.isLoading`);
      expect(source).toContain(`${collection}.isError`);
    }
    expect(source).toContain("No incoming requests.");
    expect(source).toContain("You are not following anyone yet.");
    expect(source).toContain("Accept a request to add a friend.");
    expect(source).toContain("No blocked users.");
    expect(source).toContain("No reports recorded by this account.");
    expect(app).toContain('path="/friend-sync" component={FriendSync}');
    expect(app).toContain('path="/friends" component={FriendSync}');
  });
});

describe("query-state regressions on companion, legal, and payment pages", () => {
  it("does not turn a failed companion-state query into successful first-time onboarding", () => {
    const source = page("CompanionDashboard");
    const loading = source.indexOf("if (stateQuery.isLoading)");
    const failure = source.indexOf("if (stateQuery.error)");
    const onboarding = source.indexOf("if (!companion)");
    expect(loading).toBeGreaterThanOrEqual(0);
    expect(failure).toBeGreaterThan(loading);
    expect(onboarding).toBeGreaterThan(failure);
    expect(source).toContain("Your companion setup could not be checked.");
    expect(source).toContain("Choose your AI companion.");
  });

  it("shows legal query failures and missing documents without substituting legal text", () => {
    const source = page("LegalDocument");
    const loading = source.indexOf("if (documents.isLoading)");
    const failure = source.indexOf("if (documents.error)");
    const missing = source.indexOf("if (!document)");
    const article = source.indexOf("<article className=");
    expect(loading).toBeGreaterThanOrEqual(0);
    expect(failure).toBeGreaterThan(loading);
    expect(missing).toBeGreaterThan(failure);
    expect(article).toBeGreaterThan(missing);
    expect(source).toContain("The requested document could not be retrieved.");
    expect(source).toContain("No legal text has been substituted.");
    expect(source).toContain(
      "Draft pending qualified legal review before commercial launch."
    );
  });

  it("keeps Checkout provider readiness errors unknown and fail-closed", () => {
    const source = page("Checkout");
    expect(source).toContain(
      "stripeReadiness.isError || !stripeReadiness.data"
    );
    expect(source).toContain(
      "paypalReadiness.isError || !paypalReadiness.data"
    );
    expect(source).toContain("const stripeAvailable = !stripeReadinessFailed");
    expect(source).toContain(
      "const paypalAvailable = product && !paypalReadinessFailed"
    );
    expect(source).toContain("Stripe readiness unknown");
    expect(source).toContain("PayPal readiness unknown");
    expect(source).toContain("Stripe checkout is not configured yet");
    expect(source).toContain("PayPal is not configured for this purchase yet");
    expect(source).toContain(
      "disabled={isBusy || isReadinessLoading || !stripeAvailable}"
    );
    expect(source).toContain(
      "disabled={isBusy || isReadinessLoading || !paypalAvailable}"
    );
    expect(source).toContain("Affected providers remain disabled");
  });

  it("keeps StripeCheckout disabled after readiness errors, including stale cached readiness", () => {
    const source = page("StripeCheckout");
    expect(source).toContain(
      "const readinessFailed = readiness.isError || !readiness.data"
    );
    expect(source).toContain(
      "!readiness.isLoading && !readinessFailed && readiness.data?.configured === true"
    );
    expect(source).toContain("Stripe readiness could not be checked.");
    expect(source).toContain(
      "Stripe checkout is not configured for this Streama environment."
    );
    expect(source).toContain("disabled={!canCheckout}");
    expect(source).toContain("productType: selectedProductType");
    expect(source).toContain(
      "Benefits are applied only after server-side verification"
    );
  });

  it("explains a successful empty approved product catalog without offering checkout", () => {
    const source = page("PaymentProducts");
    const emptyState = source.indexOf("if (!catalog.data?.length)");
    const productGrid = source.indexOf("catalog.data?.map(product =>");
    expect(emptyState).toBeGreaterThanOrEqual(0);
    expect(productGrid).toBeGreaterThan(emptyState);
    const emptyStateSource = source.slice(emptyState, productGrid);
    expect(emptyStateSource).toContain("No products are currently available.");
    expect(emptyStateSource).not.toContain("/checkout");
    expect(source).toContain(
      "Charges are created server-side from the selected approved product key."
    );
  });
});
