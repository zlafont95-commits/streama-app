/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * This screen never assumes that a browser redirect means payment succeeded.
 * It asks the server to verify the Checkout Session with Stripe first.
 */

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

type ConfirmationState = "failed" | "succeeded" | "verifying";

export default function PaymentSuccess() {
  const [state, setState] = useState<ConfirmationState>("verifying");
  const requested = useRef(false);
  const searchParams = typeof window === "undefined" ? null : new URLSearchParams(window.location.search);
  const sessionId = searchParams?.get("session_id") ?? null;
  const paypalOrderId = searchParams?.get("order_id") ?? null;
  const paypalSubscriptionId = searchParams?.get("subscription_id") ?? null;

  const confirmPayment = trpc.stripe.confirmPayment.useMutation({
    onError: error => {
      setState("failed");
      toast.error(error.message || "We could not verify the payment with Stripe.");
    },
    onSuccess: result => {
      setState("succeeded");
      toast.success(
        "type" in result
          ? result.type === "points"
            ? `${result.pointsAwarded} Streama points are available.`
            : "Your Streama membership is now active."
          : "This Stripe purchase was already verified. Your account benefits are unchanged.",
      );
    },
  });

  const capturePayPalPayment = trpc.paypal.capturePayment.useMutation({
    onError: error => {
      setState("failed");
      toast.error(error.message || "We could not capture the PayPal payment.");
    },
    onSuccess: result => {
      setState("succeeded");
      toast.success(
        "pointsAwarded" in result
          ? `${result.pointsAwarded} Streama points are available.`
          : "This PayPal purchase was already verified. Your points balance is unchanged.",
      );
    },
  });

  const approvePayPalSubscription = trpc.paypal.approveSubscription.useMutation({
    onError: error => {
      setState("failed");
      toast.error(error.message || "We could not verify the PayPal subscription.");
    },
    onSuccess: () => {
      setState("succeeded");
      toast.success("Your Streama membership is now active.");
    },
  });

  useEffect(() => {
    if (requested.current) return;
    if (!sessionId && !paypalOrderId && !paypalSubscriptionId) {
      setState("failed");
      return;
    }
    requested.current = true;
    if (sessionId) {
      confirmPayment.mutate({ sessionId });
    } else if (paypalOrderId) {
      capturePayPalPayment.mutate({ orderId: paypalOrderId });
    } else if (paypalSubscriptionId) {
      approvePayPalSubscription.mutate({ subscriptionId: paypalSubscriptionId });
    }
  }, [approvePayPalSubscription, capturePayPalPayment, confirmPayment, paypalOrderId, paypalSubscriptionId, sessionId]);

  const isVerifying = state === "verifying";
  const isSuccessful = state === "succeeded";

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center px-4 py-12">
      <section className="w-full rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div
          className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full text-2xl ${
            isVerifying
              ? "bg-primary/15 text-primary"
              : isSuccessful
                ? "bg-emerald-500/15 text-emerald-500"
                : "bg-destructive/15 text-destructive"
          }`}
          aria-hidden="true"
        >
          {isVerifying ? "…" : isSuccessful ? "✓" : "!"}
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          {isVerifying ? "Verifying your payment" : isSuccessful ? "Payment confirmed" : "Payment needs attention"}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
          {isVerifying
            ? "Please wait while Streama verifies the completed payment directly with the selected provider."
            : isSuccessful
              ? "Your purchase has been verified server-side. You can now enjoy your Streama benefits."
              : "We could not verify a completed Checkout Session. You have not been charged by this page; review your payment history or try again from pricing."}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a className="rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground" href={isSuccessful ? "/" : "/pricing"}>
            {isSuccessful ? "Go to Streama" : "Return to pricing"}
          </a>
          <a className="rounded-lg border border-border px-5 py-2.5 font-medium" href="/payment-history">
            View payment history
          </a>
        </div>
      </section>
    </main>
  );
}
