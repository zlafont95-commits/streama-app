/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 * Friendship, following, reporting, and shared activity are explicit,
 * authenticated, private-by-default choices backed by persisted records.
 */
import { FormEvent, useCallback, useMemo, useState } from "react";
import { Ban, Check, Flag, Loader2, Search, Send, ShieldCheck, Unlock, UserMinus, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import UserCard from "@/components/UserCard";
import { trpc } from "@/lib/trpc";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

const activityOptions = ["song", "video", "playlist", "session"] as const;
const reportReasons = ["harassment", "spam", "impersonation", "safety", "other"] as const;
const persistedName = (name: string | null | undefined) => name?.trim() || "Name unavailable";

export default function FriendSync() {
  const utils = trpc.useUtils();
  const [search, setSearch] = useState("");
  const [activityType, setActivityType] = useState<(typeof activityOptions)[number]>("song");
  const [activityTitle, setActivityTitle] = useState("");
  const [activityDetail, setActivityDetail] = useState("");
  const [reportUserId, setReportUserId] = useState("");
  const [reportReason, setReportReason] = useState<(typeof reportReasons)[number]>("harassment");
  const [reportDetails, setReportDetails] = useState("");

  const friends = trpc.friendActivity.listFriends.useQuery();
  const following = trpc.friendActivity.listFollowing.useQuery();
  const suggestions = trpc.friendActivity.listSuggestedPeople.useQuery();
  const blocked = trpc.friendActivity.listBlocked.useQuery();
  const reports = trpc.safety.listMyReports.useQuery();
  const incoming = trpc.friendActivity.listIncoming.useQuery();
  const activity = trpc.friendActivity.listActivity.useQuery({ limit: 20 });
  const people = trpc.friendActivity.searchPeople.useQuery(
    { query: search.trim() || "__" },
    { enabled: search.trim().length >= 2 },
  );

  const followingIds = useMemo(() => new Set(following.data?.map(person => person.id) ?? []), [following.data]);
  const refresh = useCallback(async () => await Promise.all([
    utils.friendActivity.listFriends.invalidate(),
    utils.friendActivity.listFollowing.invalidate(),
    utils.friendActivity.listSuggestedPeople.invalidate(),
    utils.friendActivity.listBlocked.invalidate(),
    utils.friendActivity.listIncoming.invalidate(),
    utils.friendActivity.listActivity.invalidate(),
    utils.friendActivity.searchPeople.invalidate(),
    utils.safety.listMyReports.invalidate(),
  ]), [utils.friendActivity, utils.safety]);
  const onRealtimeFriendshipUpdate = useCallback((update: unknown) => {
    if (typeof update !== "object" || update === null || !("type" in update)) return;
    if (update.type === "friendship") void refresh();
    if (update.type === "friend_activity") void utils.friendActivity.listActivity.invalidate();
  }, [refresh, utils.friendActivity]);
  const liveFriendUpdates = useRealtimeSubscription({ channels: [], onUpdate: onRealtimeFriendshipUpdate });

  const request = trpc.friendActivity.sendRequest.useMutation({
    onSuccess: async () => { toast.success("Friend request sent."); setSearch(""); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const follow = trpc.friendActivity.followUser.useMutation({
    onSuccess: async () => { toast.success("Now following this member."); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const unfollow = trpc.friendActivity.unfollowUser.useMutation({
    onSuccess: async () => { toast.success("Unfollowed this member."); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const respond = trpc.friendActivity.respond.useMutation({
    onSuccess: async () => { toast.success("Friend request updated."); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const block = trpc.friendActivity.blockUser.useMutation({
    onSuccess: async () => { toast.success("User blocked."); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const unblock = trpc.friendActivity.unblockUser.useMutation({
    onSuccess: async () => { toast.success("User unblocked."); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const report = trpc.safety.reportUser.useMutation({
    onSuccess: async result => {
      toast.success(result.created ? "Report recorded for review." : "A matching report is already recorded.");
      setReportDetails("");
      await refresh();
    },
    onError: error => toast.error(error.message),
  });
  const share = trpc.friendActivity.shareActivity.useMutation({
    onSuccess: async () => { toast.success("Shared with accepted friends only."); setActivityTitle(""); setActivityDetail(""); await refresh(); },
    onError: error => toast.error(error.message),
  });

  const pending = request.isPending || follow.isPending || unfollow.isPending || respond.isPending || block.isPending || unblock.isPending || report.isPending || share.isPending;
  const submitShare = (event: FormEvent) => {
    event.preventDefault();
    share.mutate({ activityType, title: activityTitle, detail: activityDetail || undefined, shareWithAcceptedFriends: true });
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="max-w-3xl">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><ShieldCheck className="h-4 w-4" /> Consent-aware social</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Friend Sync</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">Friendships require an accepted request. Following is a separate, private account choice. Nothing from your listening history is shared automatically.</p>
        <p className="mt-2 text-xs font-semibold text-slate-400">{liveFriendUpdates.isConnected ? "Live private friend updates connected" : "Live private friend updates reconnecting"}</p>
      </header>

      <div className="mt-8 grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)_300px]">
        <aside className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-slate-950/80 p-5">
            <h2 className="font-bold">Suggested members</h2><p className="mt-2 text-xs leading-5 text-slate-400">Shown from eligible persisted Streama accounts. Members you already follow or block are excluded.</p>
            <div className="mt-3 space-y-2">{suggestions.isLoading ? <Loader2 className="h-4 w-4 animate-spin text-violet-200" /> : suggestions.isError ? <p className="text-sm text-rose-200">Suggestions are unavailable right now.</p> : suggestions.data?.length ? suggestions.data.map(person => <UserCard key={person.id} member={person} action={<><button type="button" onClick={() => follow.mutate({ userId: person.id })} disabled={pending} className="rounded-md bg-slate-100/10 px-2 py-1 text-xs font-bold text-slate-100 hover:bg-slate-100/20"><span className="inline-flex items-center gap-1"><UserPlus className="h-3.5 w-3.5" /> Follow</span></button><button type="button" onClick={() => request.mutate({ recipientId: person.id })} disabled={pending} className="rounded-md bg-violet-200 px-2 py-1 text-xs font-bold text-slate-950">Add</button></>} />) : <p className="text-sm text-slate-400">No eligible suggestions right now.</p>}</div>
          </section>
          <section className="rounded-2xl border border-white/10 bg-slate-950/80 p-5">
            <h2 className="font-bold">Find people</h2>
            <label className="relative mt-3 block"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input value={search} onChange={event => setSearch(event.target.value)} className="w-full rounded-lg border border-white/15 bg-white/[0.06] py-2 pl-9 pr-3 text-sm" placeholder="Search by display name" /></label>
            <div className="mt-3 space-y-2">
              {people.isFetching && <Loader2 className="h-4 w-4 animate-spin text-violet-200" />}
              {people.isError && <p className="text-sm text-rose-200">People search is unavailable right now.</p>}
              {people.data?.map(person => {
                const isFollowing = followingIds.has(person.id);
                return <div key={person.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] p-2.5">
                  <span className="truncate text-sm">{persistedName(person.name)}</span>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => setReportUserId(String(person.id))} disabled={pending} className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-rose-200" aria-label={`Report ${persistedName(person.name)}`}><Flag className="h-4 w-4" /></button>
                    <button type="button" onClick={() => isFollowing ? unfollow.mutate({ userId: person.id }) : follow.mutate({ userId: person.id })} disabled={pending} className="rounded-md bg-slate-100/10 px-2 py-1 text-xs font-bold text-slate-100 hover:bg-slate-100/20">{isFollowing ? <span className="inline-flex items-center gap-1"><UserMinus className="h-3.5 w-3.5" /> Unfollow</span> : <span className="inline-flex items-center gap-1"><UserPlus className="h-3.5 w-3.5" /> Follow</span>}</button>
                    <button type="button" onClick={() => request.mutate({ recipientId: person.id })} disabled={pending} className="rounded-md bg-violet-200 px-2 py-1 text-xs font-bold text-slate-950">Add</button>
                  </div>
                </div>;
              })}
              {search.trim().length >= 2 && !people.isFetching && !people.isError && people.data?.length === 0 && <p className="text-sm text-slate-400">No matching persisted accounts.</p>}
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-950/80 p-5">
            <h2 className="font-bold">Requests</h2>
            <div className="mt-3 space-y-2">{incoming.isLoading ? <Loader2 className="h-4 w-4 animate-spin text-violet-200" /> : incoming.isError ? <p className="text-sm text-rose-200">Incoming requests are unavailable right now.</p> : incoming.data?.length ? incoming.data.map(item => <div key={item.id} className="rounded-lg bg-white/[0.04] p-3"><p className="text-sm font-bold">{persistedName(item.requesterName)}</p><div className="mt-2 flex gap-2"><button type="button" onClick={() => respond.mutate({ requestId: item.id, action: "accepted" })} disabled={pending} className="rounded-md bg-emerald-300/15 px-2 py-1 text-xs font-bold text-emerald-100">Accept</button><button type="button" onClick={() => respond.mutate({ requestId: item.id, action: "declined" })} disabled={pending} className="rounded-md bg-white/[0.08] px-2 py-1 text-xs font-bold">Decline</button></div></div>) : <p className="text-sm text-slate-400">No incoming requests.</p>}</div>
          </section>
        </aside>

        <section className="rounded-2xl border border-white/10 bg-slate-950/80 p-5">
          <div className="flex items-center gap-2"><Users className="h-5 w-5 text-violet-200" /><h2 className="text-xl font-black">Friends’ shared activity</h2></div>
          <div className="mt-5 space-y-3">
            {activity.isLoading ? <div className="flex min-h-48 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-violet-200" /></div> : activity.isError ? <div className="flex min-h-48 items-center justify-center text-center text-sm text-rose-200">Shared activity is unavailable right now.</div> : activity.data?.length ? activity.data.map(item => <article key={item.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold">{persistedName(item.userName)}</p><p className="mt-1 text-base font-semibold">{item.title}</p>{item.detail && <p className="mt-1 text-sm text-slate-300">{item.detail}</p>}</div><span className="rounded-full bg-violet-200/10 px-2.5 py-1 text-xs font-bold text-violet-100">{item.activityType}</span></div></article>) : <div className="flex min-h-48 flex-col items-center justify-center text-center"><ShieldCheck className="h-9 w-9 text-violet-200/70" /><p className="mt-3 font-bold">No shared activity yet</p><p className="mt-1 max-w-sm text-sm text-slate-400">Accepted friends can choose to share an item here. Private listening remains private.</p></div>}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-slate-950/80 p-5">
            <h2 className="font-bold">Following</h2><p className="mt-2 text-xs leading-5 text-slate-400">Only you can view or change this list.</p>
            <div className="mt-3 space-y-2">{following.isLoading ? <Loader2 className="h-4 w-4 animate-spin text-violet-200" /> : following.isError ? <p className="text-sm text-rose-200">Following is unavailable right now.</p> : following.data?.length ? following.data.map(person => <div key={person.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] p-2.5"><span className="truncate text-sm">{persistedName(person.name)}</span><button type="button" onClick={() => unfollow.mutate({ userId: person.id })} disabled={pending} className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-rose-200" aria-label={`Unfollow ${persistedName(person.name)}`}><UserMinus className="h-4 w-4" /></button></div>) : <p className="text-sm text-slate-400">You are not following anyone yet.</p>}</div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-950/80 p-5">
            <h2 className="font-bold">Your friends</h2>
            <div className="mt-3 space-y-2">{friends.isLoading ? <Loader2 className="h-4 w-4 animate-spin text-violet-200" /> : friends.isError ? <p className="text-sm text-rose-200">Friends are unavailable right now.</p> : friends.data?.length ? friends.data.map(friend => <div key={friend.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] p-2.5"><div className="flex min-w-0 items-center gap-2"><Check className="h-4 w-4 shrink-0 text-emerald-200" /><span className="truncate text-sm">{persistedName(friend.name)}</span></div><div className="flex gap-1"><button type="button" onClick={() => setReportUserId(String(friend.id))} disabled={pending} className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-rose-200" aria-label={`Report ${persistedName(friend.name)}`}><Flag className="h-4 w-4" /></button><button type="button" onClick={() => block.mutate({ userId: friend.id })} disabled={pending} className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-red-200" aria-label={`Block ${persistedName(friend.name)}`}><Ban className="h-4 w-4" /></button></div></div>) : <p className="text-sm text-slate-400">Accept a request to add a friend.</p>}</div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-950/80 p-5">
            <h2 className="font-bold">Blocked users</h2><p className="mt-2 text-xs leading-5 text-slate-400">Only you can view or reverse your blocks.</p>
            <div className="mt-3 space-y-2">{blocked.isLoading ? <Loader2 className="h-4 w-4 animate-spin text-violet-200" /> : blocked.isError ? <p className="text-sm text-rose-200">Blocked users are unavailable right now.</p> : blocked.data?.length ? blocked.data.map(person => <div key={person.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] p-2.5"><span className="truncate text-sm">{persistedName(person.name)}</span><button type="button" onClick={() => unblock.mutate({ userId: person.id })} disabled={pending} className="rounded-md p-1.5 text-emerald-200 hover:bg-white/10" aria-label={`Unblock ${persistedName(person.name)}`}><Unlock className="h-4 w-4" /></button></div>) : <p className="text-sm text-slate-400">No blocked users.</p>}</div>
          </section>

          <section className="rounded-2xl border border-rose-200/20 bg-rose-200/[0.05] p-5">
            <div className="flex items-center gap-2"><Flag className="h-4 w-4 text-rose-200" /><h2 className="font-bold">Report a user</h2></div>
            <p className="mt-2 text-xs leading-5 text-slate-300">Reports are recorded for review. Streama does not generate a moderation result or enforcement outcome.</p>
            <form onSubmit={event => { event.preventDefault(); if (reportUserId) report.mutate({ reportedUserId: Number(reportUserId), reason: reportReason, details: reportDetails.trim() || undefined }); }} className="mt-4 space-y-3">
              <select required value={reportUserId} onChange={event => setReportUserId(event.target.value)} className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm"><option value="">Select an accepted connection or use a Report action</option>{friends.data?.map(friend => <option key={friend.id} value={friend.id}>{persistedName(friend.name)}</option>)}</select>
              <p className="text-xs text-slate-400">Use the Report action beside a searched or accepted account to select that account here.</p>
              <select value={reportReason} onChange={event => setReportReason(event.target.value as (typeof reportReasons)[number])} className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm">{reportReasons.map(reason => <option key={reason} value={reason}>{reason}</option>)}</select>
              <textarea value={reportDetails} onChange={event => setReportDetails(event.target.value.slice(0, 1000))} className="min-h-20 w-full rounded-lg border border-white/[0.15] bg-white/[0.06] px-3 py-2 text-sm" placeholder="Optional details" maxLength={1000} />
              <button disabled={pending || !reportUserId} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-rose-200 px-3 py-2.5 text-sm font-black text-slate-950 disabled:opacity-55"><Flag className="h-4 w-4" /> {report.isPending ? "Recording…" : "Record report"}</button>
            </form>
            <p className="mt-3 text-xs text-slate-400">{reports.isLoading ? 'Loading report history…' : reports.isError ? 'Report history is unavailable right now.' : reports.data?.length ? `${reports.data.length} persisted report${reports.data.length === 1 ? "" : "s"} from this account.` : 'No reports recorded by this account.'}</p>
          </section>

          <section className="rounded-2xl border border-violet-200/15 bg-violet-200/[0.05] p-5">
            <h2 className="font-bold">Share an activity</h2><p className="mt-2 text-xs leading-5 text-slate-300">This is an explicit post to accepted friends. It does not publish your full listening history.</p>
            <form onSubmit={submitShare} className="mt-4 space-y-3">
              <select value={activityType} onChange={event => setActivityType(event.target.value as (typeof activityOptions)[number])} className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm">{activityOptions.map(option => <option key={option} value={option}>{option}</option>)}</select>
              <input required value={activityTitle} onChange={event => setActivityTitle(event.target.value)} className="w-full rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-sm" placeholder="What are you sharing?" />
              <input value={activityDetail} onChange={event => setActivityDetail(event.target.value)} className="w-full rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-sm" placeholder="Optional note" />
              <label className="flex gap-2 text-xs text-slate-300"><input required type="checkbox" /> I choose to share this with accepted friends.</label>
              <button disabled={pending} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-violet-200 px-3 py-2.5 text-sm font-black text-slate-950 disabled:opacity-55">{share.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Share explicitly</button>
            </form>
          </section>
        </aside>
      </div>
    </main>
  );
}
