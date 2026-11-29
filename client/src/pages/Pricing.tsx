/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

const plans = [
  { description: "Listen, discover, and join the Streama community.", name: "Free", productType: null, price: "$0", features: ["Core streaming", "Public playlists", "Community features"] },
  { description: "Unlimited listening and premium community features.", name: "Premium Monthly", productType: "subscription_monthly", price: "$9.19 / month", features: ["Ad-free streaming", "Offline listening", "Premium community tools"] },
  { description: "Save with an annual premium membership.", name: "Premium Yearly", productType: "subscription_yearly", price: "$89.19 / year", features: ["Everything in Premium", "Annual savings", "500 activation points"] },
  { description: "Discounted monthly access for eligible students.", name: "Student", productType: "subscription_student", price: "$4.99 / month", features: ["Premium streaming", "Student pricing", "100 activation points"] },
  { description: "Bring your household together with a shared membership.", name: "Family", productType: "subscription_family", price: "$14.99 / month", features: ["Family membership", "Premium streaming", "Shared benefits"] },
] as const;

export default function Pricing() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">Streama memberships</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Choose how you listen</h1>
        <p className="mt-4 text-lg text-muted-foreground">Start free, then upgrade whenever you are ready. Paid plans redirect to your selected payment provider for secure checkout.</p>
      </header>

      <section className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Streama membership plans">
        {plans.map(plan => (
          <article key={plan.name} className="flex flex-col rounded-2xl border border-border bg-card p-6">
            <h2 className="text-xl font-semibold">{plan.name}</h2>
            <p className="mt-2 min-h-12 text-sm text-muted-foreground">{plan.description}</p>
            <p className="mt-6 text-3xl font-bold">{plan.price}</p>
            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              {plan.features.map(feature => <li key={feature}>✓ {feature}</li>)}
            </ul>
            <a
              className="mt-8 inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground"
              href={plan.productType ? `/checkout?product=${plan.productType}` : "/"}
            >
              {plan.productType ? "Continue to checkout" : "Continue free"}
            </a>
          </article>
        ))}
      </section>

      <section className="mt-8 rounded-xl border border-border bg-muted/30 p-5 text-sm text-muted-foreground">
        <strong className="text-foreground">Secure billing:</strong> Streama does not collect or store card details. Stripe and PayPal handle payment authorization; your membership or points are enabled only after the provider confirms payment server-side.
      </section>
    </main>
  );
}
