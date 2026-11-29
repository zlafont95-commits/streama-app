import { Link, useLocation } from "wouter";
import { LogOut, Settings, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Account() {
  const [, navigate] = useLocation();
  const { user, loading, logout } = useAuth({ redirectOnUnauthenticated: true });

  if (loading) return <main className="flex min-h-[55vh] items-center justify-center text-slate-300">Loading account…</main>;

  const signOut = async () => {
    await logout();
    navigate("/");
  };

  return <main className="mx-auto w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><UserRound className="h-4 w-4" /> Account</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your Streama account</h1><p className="mt-3 text-sm leading-6 text-slate-300">Review the signed-in account and continue to dedicated profile, preferences, privacy, and connection controls. Sensitive identity-provider credentials are not displayed here.</p></header><section className="mt-8 rounded-2xl border border-white/10 bg-slate-950/80 p-6"><p className="text-sm text-slate-400">Signed in as</p><h2 className="mt-2 text-xl font-black">{user?.name || "Streama member"}</h2><p className="mt-1 text-sm text-slate-300">{user?.email || "Email is managed by your sign-in provider"}</p></section><section className="mt-5 grid gap-4 sm:grid-cols-2"><Link href="/profile" className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 hover:bg-white/[0.07]"><UserRound className="h-5 w-5 text-violet-200" /><h2 className="mt-3 font-black">Profile</h2><p className="mt-1 text-sm text-slate-400">Update your account-owned display information.</p></Link><Link href="/settings" className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 hover:bg-white/[0.07]"><Settings className="h-5 w-5 text-cyan-200" /><h2 className="mt-3 font-black">Preferences</h2><p className="mt-1 text-sm text-slate-400">Manage saved theme, layout, and playback settings.</p></Link><Link href="/privacy" className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 hover:bg-white/[0.07]"><ShieldCheck className="h-5 w-5 text-violet-200" /><h2 className="mt-3 font-black">Privacy</h2><p className="mt-1 text-sm text-slate-400">Control whether friend activity may share listening status.</p></Link><Link href="/integrations" className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 hover:bg-white/[0.07]"><ShieldCheck className="h-5 w-5 text-emerald-200" /><h2 className="mt-3 font-black">Connections</h2><p className="mt-1 text-sm text-slate-400">Review the display-safe status of connected providers.</p></Link></section><button onClick={signOut} className="mt-8 inline-flex items-center gap-2 rounded-xl border border-rose-200/25 px-4 py-2.5 text-sm font-bold text-rose-100 hover:bg-rose-200/10"><LogOut className="h-4 w-4" /> Sign out</button></main>;
}
