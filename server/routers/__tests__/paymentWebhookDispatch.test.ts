/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  fulfillVerifiedPayment: vi.fn(),
  getDb: vi.fn(),
  verifyPayPalWebhook: vi.fn(),
  verifyWebhookSignature: vi.fn(),
}));

vi.mock("../../db", () => ({ getDb: mocks.getDb }));
vi.mock("../../paypal", () => ({ verifyPayPalWebhook: mocks.verifyPayPalWebhook }));
vi.mock("../../stripe", () => ({ verifyWebhookSignature: mocks.verifyWebhookSignature }));
vi.mock("../../services/paymentFulfillmentService", async importOriginal => {
  const original = await importOriginal<typeof import("../../services/paymentFulfillmentService")>();
  return { ...original, fulfillVerifiedPayment: mocks.fulfillVerifiedPayment };
});

import { registerPaymentWebhookRoutes } from "../../paymentWebhooks";

type RegisteredHandler = (request: Record<string, unknown>, response: ReturnType<typeof response>) => Promise<void>;

function response() {
  const value = {
    json: vi.fn(),
    send: vi.fn(),
    status: vi.fn(),
  };
  value.status.mockReturnValue(value);
  return value;
}

function registeredRoutes() {
  const routes = new Map<string, RegisteredHandler>();
  const app = {
    post: vi.fn((path: string, ...handlers: RegisteredHandler[]) => {
      routes.set(path, handlers.at(-1)!);
    }),
  };
  registerPaymentWebhookRoutes(app as never);
  return routes;
}

function paymentDatabase(record: Record<string, unknown>) {
  return {
    select: vi.fn(() => ({ from: vi.fn(() => ({ where: vi.fn(async () => [record]) })) })),
  };
}

describe("payment webhook dispatch", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects a Stripe request before signature verification when either the signature or raw body is missing", async () => {
    const stripeHandler = registeredRoutes().get("/api/stripe/webhook")!;
    const res = response();

    await stripeHandler({ body: {}, header: vi.fn(() => undefined) }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith("Missing Stripe signature or raw request body.");
    expect(mocks.verifyWebhookSignature).not.toHaveBeenCalled();
    expect(mocks.fulfillVerifiedPayment).not.toHaveBeenCalled();
  });

  it("verifies a Stripe checkout event then dispatches only its locally matched provider payment to fulfillment", async () => {
    const database = paymentDatabase({ id: 501, stripeSessionId: "cs_live", stripePaymentIntentId: "pi_live" });
    mocks.getDb.mockResolvedValue(database);
    mocks.verifyWebhookSignature.mockReturnValue({
      type: "checkout.session.completed",
      data: { object: { id: "cs_live", metadata: { userId: "42" }, payment_intent: "pi_live" } },
    });
    const stripeHandler = registeredRoutes().get("/api/stripe/webhook")!;
    const res = response();

    await stripeHandler({ body: Buffer.from("signed"), header: vi.fn(() => "signature") }, res);

    expect(mocks.verifyWebhookSignature).toHaveBeenCalledWith(Buffer.from("signed"), "signature");
    expect(mocks.fulfillVerifiedPayment).toHaveBeenCalledWith({
      db: database,
      payment: expect.objectContaining({ id: 501 }),
      userId: 42,
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ received: true });
  });

  it("returns the safe Stripe verification failure response and never fulfills a rejected event", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocks.verifyWebhookSignature.mockImplementation(() => {
      throw new Error("signature mismatch");
    });
    const stripeHandler = registeredRoutes().get("/api/stripe/webhook")!;
    const res = response();

    await stripeHandler({ body: Buffer.from("invalid"), header: vi.fn(() => "signature") }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith("Stripe webhook verification failed.");
    expect(mocks.fulfillVerifiedPayment).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledWith("[StripeWebhook] Rejected event:", expect.any(Error));
    errorSpy.mockRestore();
  });

  it("requires PayPal verification before dispatching a locally matched capture to fulfillment", async () => {
    const database = paymentDatabase({ id: 601, metadata: JSON.stringify({ paypalOrderId: "order-live" }) });
    mocks.getDb.mockResolvedValue(database);
    mocks.verifyPayPalWebhook.mockResolvedValue(true);
    const paypalHandler = registeredRoutes().get("/api/paypal/webhook")!;
    const res = response();
    const body = {
      event_type: "PAYMENT.CAPTURE.COMPLETED",
      resource: {
        custom_id: JSON.stringify({ userId: 42 }),
        supplementary_data: { related_ids: { order_id: "order-live" } },
      },
    };

    await paypalHandler({ body, headers: { "paypal-transmission-id": "request-id" } }, res);

    expect(mocks.verifyPayPalWebhook).toHaveBeenCalledWith(body, { "paypal-transmission-id": "request-id" });
    expect(mocks.fulfillVerifiedPayment).toHaveBeenCalledWith({
      db: database,
      payment: expect.objectContaining({ id: 601 }),
      userId: 42,
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ received: true });
  });

  it("does not process a PayPal event when provider verification returns false", async () => {
    mocks.verifyPayPalWebhook.mockResolvedValue(false);
    const paypalHandler = registeredRoutes().get("/api/paypal/webhook")!;
    const res = response();

    await paypalHandler({ body: { event_type: "PAYMENT.CAPTURE.COMPLETED" }, headers: {} }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith("PayPal webhook verification failed.");
    expect(mocks.getDb).not.toHaveBeenCalled();
    expect(mocks.fulfillVerifiedPayment).not.toHaveBeenCalled();
  });
});
