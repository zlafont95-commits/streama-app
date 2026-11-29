import { Link } from "wouter";
import { CircleCheck, ShieldAlert, ShieldCheck } from "lucide-react";

export default function OAuthCallback() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 text-slate-100 sm:px-6 lg:py-16">
      <section className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 sm:p-10"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-200/10 text-cyan-200"><ShieldCheck className="h-6 w-6" /></div><h1 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl">Connection callback</h1><p className="mt-4 text-sm leading-6 text-slate-300">Provider authorization is completed only by Streama’s server-side callback flow. This page never treats a browser redirect as a successful connection and does not expose authorization codes or provider tokens.</p><div className="mt-7 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-5"><div className="flex gap-3"><ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-200" /><p className="text-sm leading-6 text-slate-400">If you arrived here without a confirmed server-side status, no provider connection has been saved. Review your connected-app inventory rather than retrying an unknown redirect.</p></div></div><Link href="/oauth-connections" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-cyan-200 px-4 py-2.5 text-sm font-black text-slate-950"><CircleCheck className="h-4 w-4" /> Review connected apps</Link></section>
    </main>
  );
}
