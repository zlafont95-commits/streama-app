import { Link, useLocation } from "wouter";
import {
  ArrowUpRight,
  LogOut,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

const accountCardClassName =
  "group relative isolate overflow-hidden rounded-2xl border border-white/[0.12] bg-gradient-to-br from-white/[0.075] via-white/[0.035] to-violet-200/[0.025] p-5 shadow-[0_16px_44px_-34px_rgba(139,92,246,0.48)] ring-1 ring-inset ring-white/[0.025] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-violet-100/25 hover:from-violet-100/[0.10] hover:shadow-[0_22px_54px_-34px_rgba(139,92,246,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-200/80 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transform-none motion-reduce:transition-none";

export default function Account() {
  const [, navigate] = useLocation();
  const authState = useAuth({ redirectOnUnauthenticated: true });
  const { user, loading, logout } = authState;

  if (loading)
    return (
      <main className="flex min-h-[55vh] items-center justify-center text-slate-300">
        Loading account…
      </main>
    );

  const signOut = async () => {
    await logout();
    navigate("/");
  };

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="relative isolate overflow-hidden rounded-3xl border border-white/[0.12] bg-gradient-to-br from-violet-200/[0.09] via-slate-950/80 to-cyan-200/[0.055] p-6 shadow-[0_24px_70px_-42px_rgba(139,92,246,0.45)] ring-1 ring-inset ring-white/[0.035] backdrop-blur-2xl sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-24 h-64 w-64 rounded-full bg-violet-300/[0.09] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-cyan-300/[0.06] blur-3xl"
        />
        <p className="relative flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200">
          <UserRound className="h-4 w-4" /> Account
        </p>
        <h1 className="relative mt-3 text-3xl font-black tracking-tight sm:text-4xl">
          Your Streama account
        </h1>
        <p className="relative mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          Review the signed-in account and continue to dedicated profile,
          preferences, privacy, and connection controls. Sensitive
          identity-provider credentials are not displayed here.
        </p>
      </header>

      <section
        aria-labelledby="account-summary-title"
        className="relative isolate mt-7 overflow-hidden rounded-3xl border border-violet-100/[0.15] bg-gradient-to-br from-violet-200/[0.08] via-slate-950/75 to-cyan-200/[0.055] p-6 shadow-[0_22px_64px_-42px_rgba(139,92,246,0.38)] ring-1 ring-inset ring-white/[0.04] backdrop-blur-2xl sm:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-violet-300/[0.08] blur-3xl"
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-violet-100/[0.14] bg-violet-200/[0.08] text-violet-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]">
            <UserRound aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm text-slate-400">Signed in as</p>
            <h2
              id="account-summary-title"
              className="mt-1 break-words text-xl font-black"
            >
              {user?.name || "Streama member"}
            </h2>
            <p className="mt-1 break-words text-sm text-slate-300">
              {user?.email || "Email is managed by your sign-in provider"}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-label="Account destinations"
        className="mt-5 grid gap-4 sm:grid-cols-2"
      >
        <Link href="/profile" className={accountCardClassName}>
          <div className="mb-4 flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-100/[0.14] bg-violet-200/[0.08] text-violet-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <UserRound aria-hidden="true" className="h-5 w-5" />
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:text-violet-100 motion-reduce:transition-none"
            />
          </div>
          <h2 className="font-black">Profile</h2>
          <p className="mt-1 text-sm leading-6 text-slate-400">
            Update your account-owned display information.
          </p>
        </Link>

        <Link href="/settings" className={accountCardClassName}>
          <div className="mb-4 flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-100/[0.14] bg-cyan-200/[0.08] text-cyan-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <Settings aria-hidden="true" className="h-5 w-5" />
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:text-violet-100 motion-reduce:transition-none"
            />
          </div>
          <h2 className="font-black">Preferences</h2>
          <p className="mt-1 text-sm leading-6 text-slate-400">
            Manage saved theme, layout, and playback settings.
          </p>
        </Link>

        <Link href="/privacy" className={accountCardClassName}>
          <div className="mb-4 flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-100/[0.14] bg-violet-200/[0.08] text-violet-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <ShieldCheck aria-hidden="true" className="h-5 w-5" />
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:text-violet-100 motion-reduce:transition-none"
            />
          </div>
          <h2 className="font-black">Privacy</h2>
          <p className="mt-1 text-sm leading-6 text-slate-400">
            Control whether friend activity may share listening status.
          </p>
        </Link>

        <Link href="/integrations" className={accountCardClassName}>
          <div className="mb-4 flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100/[0.14] bg-emerald-200/[0.08] text-emerald-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <ShieldCheck aria-hidden="true" className="h-5 w-5" />
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:text-violet-100 motion-reduce:transition-none"
            />
          </div>
          <h2 className="font-black">Connections</h2>
          <p className="mt-1 text-sm leading-6 text-slate-400">
            Review the display-safe status of connected providers.
          </p>
        </Link>
      </section>

      <button
        onClick={signOut}
        className="mt-8 inline-flex items-center gap-2 rounded-xl border border-rose-200/[0.22] bg-gradient-to-br from-rose-200/[0.08] to-rose-950/[0.20] px-4 py-2.5 text-sm font-bold text-rose-100 shadow-[0_14px_38px_-30px_rgba(251,113,133,0.55)] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-rose-100/40 hover:bg-rose-200/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200/80 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transform-none motion-reduce:transition-none"
      >
        <LogOut aria-hidden="true" className="h-4 w-4" /> Sign out
      </button>
    </main>
  );
}
