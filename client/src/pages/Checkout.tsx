/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Checkout display details are read from the same server-owned catalog that validates
 * provider sessions. The browser never supplies its own price or charge amount.
 */
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const formatCurrency = (amount: number, currency: string) => new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(amount / 100);

export default function Checkout() {
  const requestedProduct = useMemo(() => {
    const value = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("product");
    return value ?? "subscription_monthly";
  }, []);
  const [activeProvider, setActiveProvider] = useState<"paypal" | "stripe" | null>(null);
  const catalog = trpc.stripe.getCatalog.useQuery(undefined, { staleTime: 60_000 });
  const stripeReadiness = trpc.stripe.getReadiness.useQuery(undefined, { staleTime: 60_000 });
  const paypalReadiness = trpc.paypal.getReadiness.useQuery(undefined, { staleTime: 60_000 });
  const product = catalog.data?.find(entry => entry.productType === requestedProduct) ?? catalog.data?.find(entry => entry.productType === "subscription_monthly");
  const selectedProduct = product?.productType;
  const subscriptionReadiness = paypalReadiness.data?.subscriptionProductsReady as Record<string, boolean> | undefined;

  const stripeCheckout = trpc.stripe.createCheckoutSession.useMutation({
    onError: error => {
      setActiveProvider(null);
      toast.error(error.message || "Unable to start Stripe checkout.");
    },
    onSuccess: result => {
      if (!result.url) {
        setActiveProvider(null);
        toast.error("Stripe did not return a checkout URL. Please try again.");
        return;
      }
      window.location.assign(result.url);
    },
  });
  const paypalOrder = trpc.paypal.createPayment.useMutation({
    onError: error => {
      setActiveProvider(null);
      toast.error(error.message || "Unable to start PayPal checkout.");
    },
    onSuccess: result => window.location.assign(result.approvalUrl),
  });
  const paypalSubscription = trpc.paypal.createSubscriptionPayment.useMutation({
    onError: error => {
      setActiveProvider(null);
      toast.error(error.message || "Unable to start PayPal subscription checkout.");
    },
    onSuccess: result => window.location.assign(result.approvalUrl),
  });

  const startStripeCheckout = () => {
    if (!selectedProduct) return;
    if (stripeReadiness.isError || !stripeReadiness.data) {
      toast.error("Stripe readiness could not be checked. No payment has been started; please try again later.");
      return;
    }
    if (stripeReadiness.data.configured !== true) {
      toast.error("Stripe checkout is not configured yet. Please choose another provider or try again later.");
      return;
    }
    setActiveProvider("stripe");
    stripeCheckout.mutate({ productType: selectedProduct });
  };

  const startPayPalCheckout = () => {
    if (!selectedProduct || !product) return;
    if (paypalReadiness.isError || !paypalReadiness.data) {
      toast.error("PayPal readiness could not be checked. No payment has been started; please try again later.");
      return;
    }
    const paypalAvailable = product.mode === "payment" ? paypalReadiness.data?.orderReady : subscriptionReadiness?.[selectedProduct];
    if (paypalAvailable !== true) {
      toast.error("PayPal is not configured for this purchase yet. Please choose Stripe or try again later.");
      return;
    }
    setActiveProvider("paypal");
    if (selectedProduct === "points_package") paypalOrder.mutate({ productType: selectedProduct });
    else paypalSubscription.mutate({ productType: selectedProduct });
  };

  const isBusy = activeProvider !== null;
  const isReadinessLoading = stripeReadiness.isLoading || paypalReadiness.isLoading;
  const stripeReadinessFailed = stripeReadiness.isError || !stripeReadiness.data;
  const paypalReadinessFailed = paypalReadiness.isError || !paypalReadiness.data;
  const readinessFailed = stripeReadinessFailed || paypalReadinessFailed;
  const stripeAvailable = !stripeReadinessFailed && stripeReadiness.data?.configured === true;
  const paypalAvailable = product && !paypalReadinessFailed ? (product.mode === "payment" ? paypalReadiness.data?.orderReady === true : subscriptionReadiness?.[product.productType] === true) : false;

  if (catalog.isLoading || !product) {
    return <main className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center px-4 py-10 sm:px-6"><section className="w-full rounded-2xl border border-border bg-card p-6 text-center"><h1 className="text-2xl font-bold">Loading secure checkout…</h1><p className="mt-2 text-sm text-muted-foreground">Retrieving the approved Streama product catalog.</p></section></main>;
  }

  if (catalog.error) {
    return <main className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center px-4 py-10 sm:px-6"><section className="w-full rounded-2xl border border-rose-300/30 bg-rose-300/10 p-6"><h1 className="text-2xl font-bold">Checkout is temporarily unavailable.</h1><p className="mt-2 text-sm text-muted-foreground">The server-owned product catalog could not be retrieved. No payment has been started.</p><a className="mt-5 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline" href="/pricing">Return to plans</a></section></main>;
  }

  const intervalLabel = product.recurringInterval ? ` / ${product.recurringInterval}` : "";

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center px-4 py-10 sm:px-6">
      <section className="w-full rounded-2xl border border-border bg-card p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Secure checkout</p>
        <h1 className="mt-3 text-3xl font-bold">Complete your {product.name} purchase</h1>
        <div className="mt-6 flex items-center justify-between gap-5 rounded-xl bg-muted/50 p-5">
          <div><p className="font-medium">{product.name}</p><p className="mt-1 text-sm text-muted-foreground">{product.description}. Provider confirmation is required before benefits are applied.</p></div>
          <p className="shrink-0 text-xl font-bold">{formatCurrency(product.amount, product.currency)}{intervalLabel}</p>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Plan name, amount, and billing mode are loaded from Streama’s approved server catalog.</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <button type="button" className="min-h-12 rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60" disabled={isBusy || isReadinessLoading || !stripeAvailable} onClick={startStripeCheckout}>{activeProvider === "stripe" ? "Opening Stripe…" : isReadinessLoading ? "Checking Stripe…" : stripeAvailable ? "Pay securely with Stripe" : stripeReadinessFailed ? "Stripe readiness unknown" : "Stripe unavailable"}</button>
          <button type="button" className="min-h-12 rounded-lg border border-border bg-background px-4 py-3 font-medium disabled:cursor-not-allowed disabled:opacity-60" disabled={isBusy || isReadinessLoading || !paypalAvailable} onClick={startPayPalCheckout}>{activeProvider === "paypal" ? "Opening PayPal…" : isReadinessLoading ? "Checking PayPal…" : paypalAvailable ? "Pay with PayPal" : paypalReadinessFailed ? "PayPal readiness unknown" : "PayPal unavailable"}</button>
        </div>

        {!isReadinessLoading && readinessFailed ? <p className="mt-4 text-center text-sm text-amber-600" role="status">Payment provider readiness could not be checked. Affected providers remain disabled; no payment has been started.</p> : null}
        {!isReadinessLoading && !readinessFailed && (!stripeAvailable || !paypalAvailable) ? <p className="mt-4 text-center text-sm text-amber-600" role="status">Only configured payment providers are available for this purchase.</p> : null}
        <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">You will be redirected to the selected provider. Do not close the provider page until the return to Streama is complete.</p>
        <div className="mt-6 text-center"><a className="text-sm font-medium text-primary underline-offset-4 hover:underline" href="/pricing">Choose a different plan</a></div>
      </section>
    </main>
  );
}
