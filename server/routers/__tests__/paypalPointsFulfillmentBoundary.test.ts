/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const paypalSource = readFileSync(resolve(root, "server/routers/paypal.ts"), "utf8");
const schemaSource = readFileSync(resolve(root, "drizzle/schema.ts"), "utf8");

describe("PayPal points fulfillment production boundary", () => {
  it("uses a transactional pending-to-completed lock before awarding purchased points", () => {
    expect(paypalSource).toContain("return db.transaction(async tx =>");
    expect(paypalSource).toContain('eq(payments.status, "pending")');
    expect(paypalSource).toContain("sql`${users.points} + ${product.points}`");
    expect(paypalSource).toContain("alreadyProcessed: true");
  });

  it("does not give new accounts an unverified default points grant", () => {
    expect(schemaSource).toContain('points: int("points").default(0).notNull()');
    expect(schemaSource).not.toContain('points: int("points").default(450).notNull()');
  });
});
