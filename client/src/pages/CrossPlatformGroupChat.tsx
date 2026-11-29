import { Link } from "wouter";
import { MessageCircleMore, ShieldCheck, UsersRound } from "lucide-react";

export default function CrossPlatformGroupChat() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200"><MessageCircleMore className="h-4 w-4" /> Group chat</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Conversations stay within authorized Streama groups</h1><p className="mt-3 text-sm leading-6 text-slate-300">Streama does not represent messages as synced to an external platform unless that provider’s approved connection and delivery flow are configured. Use your authenticated Streama group conversations to communicate with members who have consented to participate.</p></header>
      <section className="mt-8 grid gap-5 md:grid-cols-2"><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><UsersRound className="h-7 w-7 text-cyan-200" /><h2 className="mt-4 text-xl font-black">Open group conversations</h2><p className="mt-2 text-sm leading-6 text-slate-400">Create, review, and participate in group chats through the protected membership workflow.</p><Link href="/group-chat" className="mt-6 inline-flex text-sm font-bold text-cyan-200 hover:text-cyan-100">Open group chat →</Link></article><article className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><ShieldCheck className="h-7 w-7 text-emerald-200" /><h2 className="mt-4 text-xl font-black">Review invitations first</h2><p className="mt-2 text-sm leading-6 text-slate-400">Group membership is consented. Pending invitations can be explicitly accepted or declined before a conversation becomes available.</p><Link href="/group-invites" className="mt-6 inline-flex text-sm font-bold text-cyan-200 hover:text-cyan-100">Review invitations →</Link></article></section>
    </main>
  );
}
