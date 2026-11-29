/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Payment Products route", () => {
  const page = projectFile("client/src/pages/PaymentProducts.tsx");
  const stripeRouter = projectFile("server/routers/stripe.ts");

  it("reads every display value from the protected server-owned product catalog", () => {
    expect(stripeRouter).toContain("getCatalog: protectedProcedure.query");
    expect(page).toContain("trpc.stripe.getCatalog.useQuery");
    expect(page).toContain("product.name");
    expect(page).toContain("product.amount");
    expect(page).toContain("product.recurringInterval");
    expect(page).not.toContain("ContentGrid");
  });

  it("links catalog products to checkout only by their validated product key", () => {
    expect(page).toContain("/checkout?product=${encodeURIComponent(product.productType)}");
    expect(page).toContain("Charges are created server-side from the selected approved product key");
  });

  it("has explicit loading and server-catalog error states", () => {
    expect(page).toContain("Loading available products…");
    expect(page).toContain("Products are temporarily unavailable.");
  });
});
