import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Sparkles, ArrowRight, Radio } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const utils = trpc.useUtils();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get("error");
    if (err) {
      toast.error(err);
      window.history.replaceState({}, "", "/login");
    }
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/local-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed");
      await utils.auth.me.invalidate();
      toast.success(`Welcome to Streama, ${data.user?.name || "Creator"}!`);
      setLocation("/");
    } catch (err: any) {
      toast.error(err?.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-cyan-500/20 bg-slate-900/80 backdrop-blur-xl p-8 shadow-2xl">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-widest mb-2">
          <Radio className="w-4 h-4" />
          Streama Studio & Media
        </div>
        <h1 className="text-2xl font-black tracking-tight text-white">Sign in to your account</h1>
        <p className="text-sm text-slate-400 mt-1">
          Access your music library, Storili books, AI scene studio, and live broadcasts.
        </p>

        <div className="mt-6 space-y-2.5">
          <a href="/api/auth/google" className="w-full flex items-center justify-center rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-semibold py-2.5 px-4 text-sm transition">
            Continue with Google
          </a>
          <a href="/api/auth/github" className="w-full flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold py-2.5 px-4 text-sm transition">
            Continue with GitHub
          </a>
          <a href="/api/auth/microsoft" className="w-full flex items-center justify-center rounded-xl bg-[#2F2F2F] hover:bg-[#3b3b3b] border border-slate-700 text-white font-semibold py-2.5 px-4 text-sm transition">
            Continue with Microsoft
          </a>
        </div>

        <div className="relative my-5 flex items-center">
          <div className="flex-grow border-t border-slate-800" />
          <span className="mx-3 text-xs uppercase tracking-wider text-slate-500">or with email</span>
          <div className="flex-grow border-t border-slate-800" />
        </div>

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">Display Name (optional)</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Zachary" className="w-full rounded-xl bg-slate-950/80 border border-slate-700/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">Email Address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl bg-slate-950/80 border border-slate-700/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400" />
          </div>
          <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold py-3 px-4 text-sm transition disabled:opacity-50">
            <Sparkles className="w-4 h-4" />
            {submitting ? "Signing in..." : "Continue to Streama"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
