import { Link } from "wouter";
import { Activity, MessageCircle, Radio, Users } from "lucide-react";

const destinations = [
  { href: "/social-feed", title: "Social feed", detail: "View authenticated posts and your own interactions.", icon: Activity },
  { href: "/friend-sync", title: "Friend sync", detail: "Manage consent-based friend requests and shared activity.", icon: Users },
  { href: "/active-users", title: "Presence privacy", detail: "Review the consent requirement before member presence can be shared.", icon: Radio },
  { href: "/group-chat", title: "Group chat", detail: "Join conversations where you are an approved member.", icon: MessageCircle },
];

export default function SocialHub() {
  return <main className="mx-auto w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Users className="h-4 w-4" /> Social hub</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your Streama community</h1><p className="mt-3 text-sm leading-6 text-slate-300">Choose a live social experience. Streama does not fabricate community members, activity, counts, or interactions in this hub.</p></header><section className="mt-8 grid gap-4 sm:grid-cols-2">{destinations.map(destination => { const Icon = destination.icon; return <Link key={destination.href} href={destination.href} className="group rounded-2xl border border-white/10 bg-slate-950/80 p-5 transition-colors hover:border-violet-200/30"><Icon className="h-6 w-6 text-violet-200" /><h2 className="mt-5 text-xl font-black">{destination.title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{destination.detail}</p><span className="mt-5 inline-block text-sm font-bold text-violet-100">Open section →</span></Link>})}</section></main>;
}
