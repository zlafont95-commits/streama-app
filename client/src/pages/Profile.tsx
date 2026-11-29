/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Unauthorized access, use, modification, reproduction, or distribution is prohibited
 * without explicit written permission from Zachary Lafontaine.
 */

import { Link } from "wouter";
import { Camera, Check, ImagePlus, Loader2, Settings2, ShieldCheck, UserRound } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

const SUPPORTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
const MAX_ACCOUNT_IMAGE_BYTES = 1_000_000;
type AccountImageMimeType = (typeof SUPPORTED_IMAGE_TYPES)[number];

export default function Profile() {
  const utils = trpc.useUtils();
  const profile = trpc.userProfile.getMyProfile.useQuery();
  const connections = trpc.friendActivity.listFriends.useQuery();
  const [displayName, setDisplayName] = useState("");
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);

  const refreshProfile = useCallback((update: unknown) => {
    if (!update || typeof update !== "object" || !("type" in update) || update.type !== "profile") return;
    void utils.userProfile.getMyProfile.invalidate();
  }, [utils]);
  useRealtimeSubscription({ channels: [], onUpdate: refreshProfile });

  useEffect(() => {
    if (profile.data) setDisplayName(profile.data.displayName);
  }, [profile.data]);

  const updateProfile = trpc.userProfile.updateProfile.useMutation({
    onSuccess: async () => {
      await utils.userProfile.getMyProfile.invalidate();
      toast.success("Display name updated");
    },
    onError: error => toast.error(error.message || "Could not update your profile"),
  });
  const uploadAvatar = trpc.userProfile.uploadAvatar.useMutation({
    onSuccess: async () => {
      setAvatarError(null);
      await utils.userProfile.getMyProfile.invalidate();
      toast.success("Profile picture uploaded");
    },
    onError: error => {
      setAvatarError(error.message || "Could not upload your profile picture");
      toast.error(error.message || "Could not upload your profile picture");
    },
  });
  const uploadCoverImage = trpc.userProfile.uploadCoverImage.useMutation({
    onSuccess: async () => {
      setCoverError(null);
      await utils.userProfile.getMyProfile.invalidate();
      toast.success("Profile cover image uploaded");
    },
    onError: error => {
      setCoverError(error.message || "Could not upload your profile cover image");
      toast.error(error.message || "Could not upload your profile cover image");
    },
  });

  const selectAccountImage = (file: File | undefined, kind: "avatar" | "cover") => {
    const setError = kind === "avatar" ? setAvatarError : setCoverError;
    const upload = kind === "avatar" ? uploadAvatar : uploadCoverImage;
    setError(null);
    if (!file) return;
    if (!SUPPORTED_IMAGE_TYPES.includes(file.type as AccountImageMimeType)) {
      setError("Choose a PNG, JPEG, or WebP image.");
      return;
    }
    if (file.size === 0 || file.size > MAX_ACCOUNT_IMAGE_BYTES) {
      setError("Account images must be between 1 byte and 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setError("The selected image could not be read.");
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result.split(",")[1] : null;
      if (!result) {
        setError("The selected image could not be read.");
        return;
      }
      upload.mutate({ base64Data: result, mimeType: file.type as AccountImageMimeType });
    };
    reader.readAsDataURL(file);
  };

  if (profile.isLoading) return <main className="flex min-h-[420px] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-violet-200" /></main>;
  if (profile.error || !profile.data) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Profile unavailable</h1><p className="mt-3 text-slate-300">Your account profile could not be loaded. Please retry shortly.</p></main>;

  const account = profile.data;
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="flex flex-wrap items-start justify-between gap-5"><div><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200"><UserRound className="h-4 w-4" /> Account profile</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your Streama identity</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">This view contains only account data stored by Streama. It does not invent social counts, avatar images, cover images, or listening statistics.</p></div><Link href="/settings" className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/30 px-4 py-2.5 text-sm font-bold text-cyan-100"><Settings2 className="h-4 w-4" /> Settings</Link></header>
      <section className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80"><div className="relative min-h-40 bg-slate-900">{account.coverImageUrl ? <img src={account.coverImageUrl} alt="Current profile cover image" className="absolute inset-0 h-full w-full object-cover" /> : <p className="absolute inset-0 flex items-center justify-center px-5 text-center text-sm text-slate-400">No profile cover image uploaded</p>}</div><div className="flex flex-wrap items-center gap-3 p-4"><label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-200/30 px-4 py-2.5 text-sm font-bold text-cyan-100"><ImagePlus className="h-4 w-4" /> {uploadCoverImage.isPending ? "Uploading…" : "Upload profile cover"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploadCoverImage.isPending} onChange={event => selectAccountImage(event.target.files?.[0], "cover")} /></label><p className="text-xs text-slate-400">PNG, JPEG, or WebP · up to 1 MB · stored only for your account.</p>{coverError && <p className="basis-full text-sm text-red-300">{coverError}</p>}</div></section>
      <section className="mt-5 grid gap-5 md:grid-cols-[1.2fr_0.8fr]"><form onSubmit={event => { event.preventDefault(); updateProfile.mutate({ displayName: displayName.trim() }); }} className="rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><h2 className="text-xl font-black">Profile details</h2><div className="mt-5 flex flex-wrap items-center gap-4"><div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-cyan-200/25 bg-slate-900">{account.avatarUrl ? <img src={account.avatarUrl} alt="Current profile picture" className="h-full w-full object-cover" /> : <UserRound className="h-8 w-8 text-slate-500" aria-label="No profile picture uploaded" />}</div><label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-200/30 px-4 py-2.5 text-sm font-bold text-cyan-100"><Camera className="h-4 w-4" /> {uploadAvatar.isPending ? "Uploading…" : "Upload profile picture"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploadAvatar.isPending} onChange={event => selectAccountImage(event.target.files?.[0], "avatar")} /></label><p className="basis-full text-xs text-slate-400">PNG, JPEG, or WebP · up to 1 MB · stored only for your account.</p>{avatarError && <p className="basis-full text-sm text-red-300">{avatarError}</p>}</div><label className="mt-5 block text-sm font-semibold text-slate-200">Display name<input value={displayName} onChange={event => setDisplayName(event.target.value.slice(0, 100))} maxLength={100} className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-white outline-none ring-cyan-300 focus:ring-2" /></label><dl className="mt-5 space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-400">Account email</dt><dd className="text-right text-slate-100">{account.email ?? "Not available"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-400">Member since</dt><dd className="text-right text-slate-100">{new Date(account.createdAt).toLocaleDateString()}</dd></div></dl><button type="submit" disabled={!displayName.trim() || updateProfile.isPending} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-200 px-4 py-2.5 text-sm font-black text-slate-950 disabled:opacity-50"><Check className="h-4 w-4" /> {updateProfile.isPending ? "Saving…" : "Save display name"}</button></form><div className="space-y-5"><aside className="rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><ShieldCheck className="h-6 w-6 text-emerald-200" /><h2 className="mt-3 text-xl font-black">Membership</h2><p className="mt-2 text-sm capitalize text-slate-200">{account.subscriptionTier.replace(/_/g, " ")} · {account.subscriptionStatus}</p><p className="mt-5 text-3xl font-black text-amber-200">{account.points.toLocaleString()}</p><p className="text-sm text-slate-400">Streama points</p><Link href="/subscription" className="mt-6 inline-flex text-sm font-bold text-cyan-200 hover:text-cyan-100">Manage membership →</Link><Link href="/oauth-connections" className="mt-3 block text-sm font-bold text-cyan-200 hover:text-cyan-100">Manage connected apps →</Link></aside><aside className="rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6"><h2 className="text-xl font-black">Your connections</h2><p className="mt-2 text-sm text-slate-400">Only accepted connections from your own account are listed here. Streama does not expose a public social graph.</p>{connections.isLoading ? <Loader2 className="mt-5 h-5 w-5 animate-spin text-cyan-200" aria-label="Loading connections" /> : connections.error ? <p className="mt-5 text-sm text-red-300">Connections unavailable. Please retry shortly.</p> : connections.data?.length ? <ul className="mt-5 space-y-2">{connections.data.map(connection => <li key={connection.id} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm font-semibold text-slate-100">{connection.name}</li>)}</ul> : <p className="mt-5 text-sm text-slate-400">No accepted connections yet.</p>}<Link href="/friends" className="mt-5 inline-flex text-sm font-bold text-cyan-200 hover:text-cyan-100">Manage connections →</Link></aside></div></section>
    </main>
  );
}
