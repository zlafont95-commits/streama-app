/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Product names, amounts, and billing intervals come only from the protected
 * server-owned catalog used by provider checkout creation.
 */
import { ArrowRight, CircleDollarSign, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { trpc } from "@/lib/trpc";

const formatCurrency = (amount: number, currency: string) => new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(amount / 100);

export default function PaymentProducts() {
  const catalog = trpc.stripe.getCatalog.useQuery(undefined, { staleTime: 60_000 });

  if (catalog.isLoading) return <main className="flex min-h-[55vh] items-center justify-center text-slate-200"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading available products…</main>;
  if (catalog.error) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4 py-10"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100"><h1 className="text-2xl font-bold">Products are temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">The approved Streama product catalog could not be retrieved. No payment has been started.</p></section></main>;
  if (!catalog.data?.length) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4 py-10"><section className="w-full rounded-2xl border border-white/10 bg-slate-950/80 p-7 text-center text-slate-100"><h1 className="text-2xl font-bold">No products are currently available.</h1><p className="mt-2 text-sm text-slate-300">The approved Streama catalog is empty. Please check again later.</p></section></main>;

  return <main className="mx-auto min-h-[60vh] w-full max-w-7xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
    <header className="rounded-3xl border border-violet-200/15 bg-gradient-to-r from-violet-400/15 via-cyan-400/10 to-transparent px-6 py-8 sm:px-9"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Sparkles className="h-4 w-4" /> Approved catalog</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Choose your Streama upgrade.</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">Plan names, pricing, and billing intervals are provided by the secure server catalog. You will choose a configured payment provider only after selecting a product.</p></header>
    <section className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{catalog.data?.map(product => <article key={product.productType} className="flex min-h-72 flex-col rounded-2xl border border-white/10 bg-slate-950/80 p-6"><div className="flex items-start justify-between gap-4"><CircleDollarSign className="h-7 w-7 text-cyan-200" /><span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold capitalize text-slate-200">{product.mode === "subscription" ? "Membership" : "One-time"}</span></div><h2 className="mt-6 text-xl font-bold">{product.name}</h2><p className="mt-2 flex-1 text-sm leading-6 text-slate-300">{product.description}</p><p className="mt-6 text-3xl font-black">{formatCurrency(product.amount, product.currency)}{product.recurringInterval ? <span className="text-base font-semibold text-slate-400"> / {product.recurringInterval}</span> : null}</p>{product.points ? <p className="mt-2 text-sm font-semibold text-cyan-100">Includes {product.points.toLocaleString()} Streama Points</p> : null}<a href={`/checkout?product=${encodeURIComponent(product.productType)}`} className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-violet-200">Continue securely <ArrowRight className="h-4 w-4" /></a></article>)}</section>
    <p className="mt-7 flex gap-2 text-xs leading-5 text-slate-400"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-200" /> Charges are created server-side from the selected approved product key. This page does not define or submit a price.</p>
  </main>;
}
