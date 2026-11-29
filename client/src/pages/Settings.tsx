/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { Bell, Headphones, Loader2, Lock, Settings2, UserRound } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

const sections = [
  { href: "/push-notifications", title: "Notification preferences", detail: "Manage notification permission and delivery preferences through authenticated notification controls.", icon: Bell },
  { href: "/privacy", title: "Privacy controls", detail: "Review visibility and consent choices through the privacy controls available to your account.", icon: Lock },
  { href: "/profile", title: "Profile", detail: "Update the account information you choose to share with other Streama members.", icon: UserRound },
];

type DeviceType = "headphones" | "speakers" | "earbuds" | "car" | "custom";

export default function Settings() {
  const { user, loading: authLoading } = useAuth();
  const utils = trpc.useUtils();
  const preferences = trpc.userProfile.getPreferences.useQuery(undefined, { retry: false });
  const audioProfiles = trpc.audio.getMyAudioProfiles.useQuery(undefined, { retry: false });
  const [theme, setTheme] = useState<"system" | "dark" | "light">("system");
  const [compactMode, setCompactMode] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const [profileName, setProfileName] = useState("");
  const [deviceType, setDeviceType] = useState<DeviceType>("headphones");

  const refreshSettings = useCallback((update: unknown) => {
    if (!update || typeof update !== "object" || !("type" in update) || update.type !== "settings") return;
    void utils.userProfile.getPreferences.invalidate();
    void utils.userProfile.getPrivacySettings.invalidate();
  }, [utils]);
  useRealtimeSubscription({ channels: [], onUpdate: refreshSettings });

  useEffect(() => {
    if (!preferences.data) return;
    setTheme(preferences.data.theme);
    setCompactMode(preferences.data.compactMode);
    setAutoplay(preferences.data.autoplay);
  }, [preferences.data]);

  const updatePreferences = trpc.userProfile.updatePreferences.useMutation({
    onSuccess: async () => {
      await utils.userProfile.getPreferences.invalidate();
      toast.success("Preferences saved");
    },
    onError: error => toast.error(error.message || "Preferences could not be saved"),
  });

  const activateProfile = trpc.audio.setActiveProfile.useMutation({
    onSuccess: async () => {
      await utils.audio.getMyAudioProfiles.invalidate();
      toast.success("Audio profile selected");
    },
    onError: error => toast.error(error.message || "Audio profile could not be selected"),
  });

  const createProfile = trpc.audio.createAudioProfile.useMutation({
    onSuccess: async result => {
      setProfileName("");
      await utils.audio.getMyAudioProfiles.invalidate();
      activateProfile.mutate({ profileId: result.profileId });
    },
    onError: error => toast.error(error.message || "Audio profile could not be created"),
  });

  const profiles = audioProfiles.data ?? [];
  const isSavingProfile = createProfile.isPending || activateProfile.isPending;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="max-w-3xl">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Settings2 className="h-4 w-4" /> Settings</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Account preferences</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">Display, playback, and audio-profile preferences below are saved to your Streama account. Privacy, notification, and profile controls remain in their dedicated authenticated areas.</p>
      </header>

      {!authLoading && (
        <section className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4 text-sm text-slate-300">
          <span className="font-semibold text-slate-100">Account: </span>{user?.name || user?.email || "Sign in to manage account preferences"}
        </section>
      )}

      <section className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-5">
          <form onSubmit={event => { event.preventDefault(); updatePreferences.mutate({ theme, compactMode, autoplay }); }} className="rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6">
            <h2 className="text-xl font-black">Saved preferences</h2>
            {preferences.isLoading ? (
              <div className="flex min-h-44 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-violet-200" /></div>
            ) : preferences.error ? (
              <p className="mt-4 text-sm text-rose-200">Preferences are unavailable. No settings were changed.</p>
            ) : (
              <>
                <label className="mt-5 block text-sm font-semibold text-slate-200">Theme preference
                  <select value={theme} onChange={event => setTheme(event.target.value as typeof theme)} className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-white outline-none ring-violet-300 focus:ring-2">
                    <option value="system">System</option><option value="dark">Dark</option><option value="light">Light</option>
                  </select>
                </label>
                <label className="mt-5 flex items-center justify-between gap-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <span><span className="block text-sm font-semibold">Compact layout</span><span className="mt-1 block text-xs text-slate-400">Prefer denser content spacing where supported.</span></span>
                  <input checked={compactMode} onChange={event => setCompactMode(event.target.checked)} type="checkbox" className="h-5 w-5 accent-violet-300" />
                </label>
                <label className="mt-3 flex items-center justify-between gap-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <span><span className="block text-sm font-semibold">Autoplay preference</span><span className="mt-1 block text-xs text-slate-400">Save your preference for supported players. Browser permissions still apply.</span></span>
                  <input checked={autoplay} onChange={event => setAutoplay(event.target.checked)} type="checkbox" className="h-5 w-5 accent-violet-300" />
                </label>
                <button disabled={updatePreferences.isPending} className="mt-6 rounded-xl bg-violet-200 px-4 py-2.5 text-sm font-black text-slate-950 disabled:opacity-50">{updatePreferences.isPending ? "Saving…" : "Save preferences"}</button>
                {preferences.data?.persisted === false && <p className="mt-3 text-xs text-slate-500">These are Streama defaults until you save a change.</p>}
              </>
            )}
          </form>

          <section className="rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6" aria-labelledby="audio-profiles-heading">
            <div className="flex items-start gap-3"><Headphones className="mt-0.5 h-5 w-5 text-violet-200" /><div><h2 id="audio-profiles-heading" className="text-xl font-black">Audio profiles</h2><p className="mt-1 text-sm leading-6 text-slate-400">Save a device-specific profile for supported Streama players. This records your preference; it does not claim to alter unavailable catalog playback.</p></div></div>
            {audioProfiles.isLoading ? <div className="mt-5 flex items-center gap-2 text-sm text-slate-300"><Loader2 className="h-4 w-4 animate-spin" /> Loading audio profiles</div> : audioProfiles.error ? <p className="mt-5 text-sm text-rose-200">Audio profiles are unavailable. No changes were made.</p> : <>
              {profiles.length > 0 ? <label className="mt-5 block text-sm font-semibold text-slate-200">Active profile
                <select value={profiles.find(profile => profile.isActive)?.id ?? ""} onChange={event => { const profileId = Number(event.target.value); if (profileId) activateProfile.mutate({ profileId }); }} disabled={isSavingProfile} className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-white outline-none ring-violet-300 focus:ring-2 disabled:opacity-50">
                  <option value="">No active profile</option>
                  {profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.profileName} · {profile.deviceType}</option>)}
                </select>
              </label> : <p className="mt-5 text-sm text-slate-400">No saved audio profiles yet.</p>}
              <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_10rem_auto]">
                <label className="sr-only" htmlFor="audio-profile-name">Audio profile name</label>
                <input id="audio-profile-name" value={profileName} onChange={event => setProfileName(event.target.value)} maxLength={120} placeholder="Profile name, e.g. Travel earbuds" className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none ring-violet-300 placeholder:text-slate-500 focus:ring-2" />
                <label className="sr-only" htmlFor="audio-device-type">Device type</label>
                <select id="audio-device-type" value={deviceType} onChange={event => setDeviceType(event.target.value as DeviceType)} className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none ring-violet-300 focus:ring-2"><option value="headphones">Headphones</option><option value="earbuds">Earbuds</option><option value="speakers">Speakers</option><option value="car">Car</option><option value="custom">Custom</option></select>
                <button type="button" disabled={!profileName.trim() || isSavingProfile} onClick={() => createProfile.mutate({ profileName: profileName.trim(), deviceType, isDefault: profiles.length === 0 })} className="rounded-xl bg-violet-200 px-4 py-2.5 text-sm font-black text-slate-950 disabled:opacity-50">{createProfile.isPending ? "Creating…" : "Add profile"}</button>
              </div>
            </>}
          </section>
        </div>

        <section className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {sections.map(section => {
            const Icon = section.icon;
            return <Link key={section.href} href={section.href} className="rounded-2xl border border-white/10 bg-slate-950/80 p-5 transition-colors hover:border-violet-200/30"><Icon className="h-6 w-6 text-violet-200" /><h2 className="mt-4 text-lg font-black">{section.title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{section.detail}</p><span className="mt-4 inline-block text-sm font-bold text-violet-100">Open controls →</span></Link>;
          })}
        </section>
      </section>
    </main>
  );
}
