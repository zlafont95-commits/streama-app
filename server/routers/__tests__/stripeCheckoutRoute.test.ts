/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("StripeCheckout route", () => {
  const page = projectFile("client/src/pages/StripeCheckout.tsx");
  const router = projectFile("server/routers/stripe.ts");

  it("loads product display data from the authenticated server-owned Stripe catalog", () => {
    expect(router).toContain("getCatalog: protectedProcedure.query");
    expect(router).toContain("Object.entries(STRIPE_PRODUCT_CATALOG)");
    expect(page).toContain("trpc.stripe.getCatalog.useQuery");
    expect(page).toContain("server-owned catalog");
    expect(page).not.toContain("Using mock data instead");
  });

  it("starts hosted checkout only from a fixed product key and redirects to Stripe’s returned URL", () => {
    expect(page).toContain("trpc.stripe.createCheckoutSession.useMutation");
    expect(page).toContain("createCheckout.mutate({ productType: selectedProductType })");
    expect(page).toContain("window.location.assign(result.url)");
    expect(page).toContain("trpc.stripe.getReadiness.useQuery");
    expect(page).toContain("Stripe checkout unavailable");
  });

  it("explains server-side confirmation and offers a route to the alternate provider chooser", () => {
    expect(page).toContain("server-side verification");
    expect(page).toContain("Stripe securely collects payment details");
    expect(page).toContain("Choose another payment method");
    expect(page).toContain("/checkout?product=${selectedProductType}");
  });
});
