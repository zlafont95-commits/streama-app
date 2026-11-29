/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Checkout route catalog integrity", () => {
  const page = projectFile("client/src/pages/Checkout.tsx");
  const stripeRouter = projectFile("server/routers/stripe.ts");

  it("retrieves product display details from the protected server-owned catalog", () => {
    expect(stripeRouter).toContain("getCatalog: protectedProcedure.query");
    expect(page).toContain("trpc.stripe.getCatalog.useQuery");
    expect(page).toContain("Plan name, amount, and billing mode are loaded from Streama’s approved server catalog");
    expect(page).not.toContain('points_package: { label: "1,000 Streama Points"');
  });

  it("continues to send only catalog product keys to provider-specific server workflows", () => {
    expect(page).toContain("stripeCheckout.mutate({ productType: selectedProduct })");
    expect(page).toContain("paypalOrder.mutate({ productType: selectedProduct })");
    expect(page).toContain("paypalSubscription.mutate({ productType: selectedProduct })");
    expect(page).toContain("window.location.assign(result.url)");
  });

  it("maintains readiness checks before provider redirection", () => {
    expect(page).toContain("trpc.stripe.getReadiness.useQuery");
    expect(page).toContain("trpc.paypal.getReadiness.useQuery");
    expect(page).toContain("Only configured payment providers are available for this purchase.");
  });
});
