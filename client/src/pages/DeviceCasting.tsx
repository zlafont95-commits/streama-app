import { Link } from "wouter";
import { Cast, MonitorCog, ShieldCheck } from "lucide-react";

export default function DeviceCasting() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200"><Cast className="h-4 w-4" /> Device casting</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Manage registered playback devices</h1><p className="mt-3 text-sm leading-6 text-slate-300">Streama does not invent nearby devices or claim a Chromecast or AirPlay session is active. Device information appears only after it has been registered to your authenticated account.</p></header>
      <section className="mt-8 rounded-3xl border border-white/10 bg-slate-950/80 p-6 sm:p-8"><MonitorCog className="h-8 w-8 text-cyan-200" /><h2 className="mt-5 text-xl font-black">Open device management</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Review saved devices and account-scoped device status through the registered-device controls. Provider-specific casting availability depends on the device and provider configuration.</p><Link href="/casting" className="mt-6 inline-flex rounded-xl bg-cyan-200 px-4 py-2.5 text-sm font-black text-slate-950">Manage registered devices</Link></section>
      <aside className="mt-6 flex gap-3 rounded-2xl border border-dashed border-white/15 p-5 text-sm leading-6 text-slate-400"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" />Streama will show explicit configuration-required states instead of reporting a successful cast when no real provider session exists.</aside>
    </main>
  );
}
