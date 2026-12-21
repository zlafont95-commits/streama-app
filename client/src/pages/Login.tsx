// Copyright (c) 2026 Streama. All Rights Reserved.
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Mail, Phone, Radio, ShieldCheck, Github } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function Login() {
  const [, setLocation] = useLocation();
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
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
    const identifier = authMethod === "email" ? email.trim() : phone.trim();
    if (!identifier) {
      toast.error(
        authMethod === "email"
          ? "Please enter your email address."
          : "Please enter your mobile phone number."
      );
      return;
    }

    setSubmitting(true);
    try {
      const normalizedEmail =
        authMethod === "email"
          ? email.trim()
          : `${phone.replace(/[^0-9]/g, "")}@https://streampointapp.com`;

      const res = await fetch("/api/auth/local-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: normalizedEmail,
          phone: authMethod === "phone" ? phone.trim() : undefined,
          name: name.trim() || (authMethod === "phone" ? phone.trim() : undefined),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");

      // Mark fresh verification so Legal, Privacy, Push & Geo-License gate triggers immediately
      sessionStorage.setItem("streama_just_verified", "true");
      await utils.auth.me.invalidate();
      toast.success(`Verified! Welcome to Streama, ${data.user?.name || "Creator"}`);
      setLocation("/");
    } catch (err: any) {
      toast.error(err?.message || "Unable to verify account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="streama-eye-comfort-canvas min-h-screen text-[#eef2f8] flex items-center justify-center p-4">
      <div className="streama-rich-card w-full max-w-md rounded-3xl p-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-[#f4c96b] text-xs font-bold uppercase tracking-widest">
            <Radio className="w-4 h-4" />
            Streama Studio & Media
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#9aa7bd] bg-white/5 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-[#5ce1e6]" />
            Verified Access
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#eef2f8]">
          Enter Streama
        </h1>
        <p className="text-sm text-[#9aa7bd] mt-1">
          Stream, create, import, and publish in comfort. Verify with your email or phone number to continue.
        </p>

        {/* Primary Verification Toggle: Email vs Phone # */}
        <div className="mt-6 grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#0b0e14]/80 border border-white/10">
          <button
            type="button"
            onClick={() => setAuthMethod("email")}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition ${
              authMethod === "email"
                ? "bg-[#182030] text-[#f4c96b] shadow-sm border border-[#f4c96b]/30"
                : "text-[#9aa7bd] hover:text-white"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Email Address
          </button>
          <button
            type="button"
            onClick={() => setAuthMethod("phone")}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition ${
              authMethod === "phone"
                ? "bg-[#182030] text-[#f4c96b] shadow-sm border border-[#f4c96b]/30"
                : "text-[#9aa7bd] hover:text-white"
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            Phone #
          </button>
        </div>

        <form onSubmit={handleSignIn} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#9aa7bd] mb-1">
              Display Name (Optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Creator or Listener Name"
              className="w-full rounded-xl bg-[#0b0e14]/90 border border-white/10 px-3.5 py-2.5 text-sm text-[#eef2f8] placeholder:text-slate-500 focus:outline-none focus:border-[#f4c96b]/50 transition"
            />
          </div>

          {authMethod === "email" ? (
            <div>
              <label className="block text-xs font-medium text-[#9aa7bd] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#0b0e14]/90 border border-white/10 px-3.5 py-2.5 text-sm text-[#eef2f8] placeholder:text-slate-500 focus:outline-none focus:border-[#f4c96b]/50 transition"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-[#9aa7bd] mb-1">
                Mobile Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (604) 555-0199"
                className="w-full rounded-xl bg-[#0b0e14]/90 border border-white/10 px-3.5 py-2.5 text-sm text-[#eef2f8] placeholder:text-slate-500 focus:outline-none focus:border-[#f4c96b]/50 transition"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#f4c96b] to-[#eab308] hover:brightness-105 text-[#0b0e14] font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/15 transition disabled:opacity-60"
          >
            <span>{submitting ? "Verifying..." : "Verify & Continue"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Secondary Smaller GitHub Option at the Bottom */}
        <div className="mt-6 pt-4 border-t border-white/10 flex flex-col items-center">
          <span className="text-[11px] text-[#9aa7bd] mb-2">Or verify with developer account</span>
          <a
            href="/api/oauth/github?postVerify=1"
            onClick={() => sessionStorage.setItem("streama_just_verified", "true")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-[#9aa7bd] hover:text-white transition"
          >
            <Github className="w-3.5 h-3.5" />
            <span>Continue with GitHub</span>
          </a>
        </div>
      </div>
    </div>
  );
}
