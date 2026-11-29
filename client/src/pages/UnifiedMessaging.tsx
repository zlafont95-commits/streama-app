import { Link } from "wouter";
import { MessageCircle, MessagesSquare, Video } from "lucide-react";

const destinations = [
  { href: "/messages", title: "Direct messages", detail: "Open your authenticated Streama conversations.", icon: MessageCircle },
  { href: "/group-chat", title: "Group chat", detail: "Create and participate in consented groups with their members.", icon: MessagesSquare },
  { href: "/video-chat", title: "Video chat", detail: "Join an explicitly accepted LiveKit call from its protected room flow.", icon: Video },
];

export default function UnifiedMessaging() {
  return <main className="mx-auto w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><MessagesSquare className="h-4 w-4" /> Messaging</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Choose a messaging experience</h1><p className="mt-3 text-sm leading-6 text-slate-300">Streama keeps direct messages, group conversations, and video calls in their dedicated authenticated flows. This page does not manufacture a combined inbox or cross-platform message history.</p></header><section className="mt-8 grid gap-4 md:grid-cols-3">{destinations.map(destination => { const Icon = destination.icon; return <Link key={destination.href} href={destination.href} className="rounded-2xl border border-white/10 bg-slate-950/80 p-6 transition-colors hover:border-violet-200/30"><Icon className="h-7 w-7 text-violet-200" /><h2 className="mt-5 text-xl font-black">{destination.title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{destination.detail}</p><span className="mt-5 inline-block text-sm font-bold text-violet-100">Open →</span></Link>})}</section></main>;
}
