/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * The browser selects a server-owned product key only. Stripe creates and confirms
 * the hosted session; no price, payment secret, or payment-success state is trusted
 * from this page.
 */
import { CheckCircle2, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const productTypes = [
  "subscription_monthly",
  "subscription_yearly",
  "subscription_student",
  "subscription_family",
  "points_package",
] as const;

type StripeProductType = (typeof productTypes)[number];

function isStripeProductType(value: string | null): value is StripeProductType {
  return Boolean(value && productTypes.includes(value as StripeProductType));
}

function priceLabel(amount: number, currency: string, recurringInterval: "month" | "year" | null) {
  const formatted = new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(amount / 100);
  return recurringInterval ? `${formatted} / ${recurringInterval}` : formatted;
}

export default function StripeCheckout() {
  const queryProduct = useMemo(() => {
    const value = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("product");
    return isStripeProductType(value) ? value : "subscription_monthly";
  }, []);
  const [selectedProductType, setSelectedProductType] = useState<StripeProductType>(queryProduct);
  const catalog = trpc.stripe.getCatalog.useQuery(undefined, { staleTime: 60_000 });
  const readiness = trpc.stripe.getReadiness.useQuery(undefined, { staleTime: 60_000 });
  const createCheckout = trpc.stripe.createCheckoutSession.useMutation({
    onSuccess: result => {
      if (!result.url) {
        toast.error("Stripe did not return a checkout URL. Please try again.");
        return;
      }
      window.location.assign(result.url);
    },
    onError: error => toast.error(error.message || "Unable to start Stripe checkout."),
  });

  const selectedProduct = catalog.data?.find(product => product.productType === selectedProductType);
  const readinessFailed = readiness.isError || !readiness.data;
  const canCheckout = !readiness.isLoading && !readinessFailed && readiness.data?.configured === true && Boolean(selectedProduct) && !createCheckout.isPending;

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <section className="overflow-hidden rounded-3xl border border-cyan-200/15 bg-slate-950 text-slate-100 shadow-2xl shadow-cyan-950/20">
        <header className="border-b border-white/10 bg-gradient-to-r from-cyan-400/15 via-violet-500/10 to-transparent px-6 py-8 sm:px-9">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200"><CreditCard className="h-4 w-4" /> Secure Stripe checkout</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Choose your Streama purchase.</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">Plans and prices below are provided by Streama’s server-owned catalog. When you continue, Stripe hosts the payment page and Streama verifies completion on your return.</p>
        </header>

        <div className="grid gap-8 px-6 py-7 lg:grid-cols-[1.5fr_0.85fr] sm:px-9">
          <section aria-label="Stripe products">
            {catalog.isLoading ? <div className="flex min-h-60 items-center justify-center text-slate-300"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading available purchases…</div> : null}
            {catalog.error ? <div className="rounded-2xl border border-rose-300/25 bg-rose-300/10 p-5 text-sm text-rose-100" role="alert">We could not load the Stripe catalog. Please refresh and try again.</div> : null}
            {catalog.data ? <div className="grid gap-3 sm:grid-cols-2">
              {catalog.data.map(product => {
                const selected = product.productType === selectedProductType;
                return <button key={product.productType} type="button" onClick={() => setSelectedProductType(product.productType)} className={`rounded-2xl border p-5 text-left transition focus:outline-none focus:ring-2 focus:ring-cyan-200 ${selected ? "border-cyan-200 bg-cyan-300/10" : "border-white/10 bg-white/[0.03] hover:border-white/30 hover:bg-white/[0.06]"}`} aria-pressed={selected}>
                  <div className="flex items-start justify-between gap-3"><div><h2 className="font-bold text-white">{product.name}</h2><p className="mt-1 text-sm text-slate-300">{product.description}</p></div>{selected ? <CheckCircle2 className="h-5 w-5 shrink-0 text-cyan-200" aria-label="Selected" /> : null}</div>
                  <p className="mt-5 text-xl font-black text-cyan-100">{priceLabel(product.amount, product.currency, product.recurringInterval)}</p>
                  {product.points ? <p className="mt-1 text-xs font-medium text-violet-200">Includes {product.points.toLocaleString()} Streama Points</p> : null}
                </button>;
              })}
            </div> : null}
          </section>

          <aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-cyan-200">Order summary</p>
            {selectedProduct ? <><h2 className="mt-4 text-xl font-bold">{selectedProduct.name}</h2><p className="mt-2 text-sm leading-6 text-slate-300">{selectedProduct.description}</p><p className="mt-5 text-3xl font-black text-white">{priceLabel(selectedProduct.amount, selectedProduct.currency, selectedProduct.recurringInterval)}</p></> : <p className="mt-4 text-sm text-slate-300">Select an available Stripe product to continue.</p>}
            <button type="button" disabled={!canCheckout} onClick={() => createCheckout.mutate({ productType: selectedProductType })} className="mt-7 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60">
              {createCheckout.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Opening Stripe…</> : readiness.isLoading ? "Checking Stripe…" : readinessFailed ? "Stripe readiness unknown" : readiness.data?.configured ? "Continue securely with Stripe" : "Stripe checkout unavailable"}
            </button>
            {!readiness.isLoading && readinessFailed ? <p className="mt-3 text-center text-xs leading-5 text-amber-200" role="status">Stripe readiness could not be checked. Checkout remains disabled; no payment has been started.</p> : null}
            {!readiness.isLoading && !readinessFailed && readiness.data?.configured !== true ? <p className="mt-3 text-center text-xs leading-5 text-amber-200" role="status">Stripe checkout is not configured for this Streama environment. Checkout remains disabled.</p> : null}
            <a href={`/checkout?product=${selectedProductType}`} className="mt-4 block text-center text-sm font-semibold text-cyan-200 underline-offset-4 hover:underline">Choose another payment method</a>
            <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-xs leading-5 text-slate-300"><p className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-200" /> Stripe securely collects payment details; Streama never sees your card number.</p><p className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-200" /> Benefits are applied only after server-side verification of Stripe’s result.</p></div>
          </aside>
        </div>
      </section>
    </main>
  );
}
