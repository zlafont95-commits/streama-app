import { Link } from "wouter";
import { Gamepad2, HeartHandshake, ListMusic } from "lucide-react";

const features = [
  { href: "/companion", title: "Companion", detail: "Choose how to grow and personalize your account-linked companion.", icon: HeartHandshake },
  { href: "/music-queue", title: "Collaborative queue", detail: "Create or join a participant-authorized shared listening queue.", icon: ListMusic },
  { href: "/dj-mode", title: "DJ mode", detail: "Use host-controlled DJ sessions with participant-aware queue access.", icon: Gamepad2 },
];

export default function EnhancedFeatures() {
  return <main className="mx-auto w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Gamepad2 className="h-4 w-4" /> Enhanced features</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Explore available experiences</h1><p className="mt-3 text-sm leading-6 text-slate-300">This guide only links to current Streama features. It does not simulate a feature catalog, usage activity, or recommendations.</p></header><section className="mt-8 grid gap-4 md:grid-cols-3">{features.map(feature => { const Icon = feature.icon; return <Link key={feature.href} href={feature.href} className="rounded-2xl border border-white/10 bg-slate-950/80 p-6 transition-colors hover:border-violet-200/30"><Icon className="h-7 w-7 text-violet-200" /><h2 className="mt-5 text-xl font-black">{feature.title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{feature.detail}</p><span className="mt-5 inline-block text-sm font-bold text-violet-100">Open →</span></Link>})}</section></main>;
}
