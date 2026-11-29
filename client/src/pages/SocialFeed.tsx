/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Feed actions are authenticated and server-recorded. Client-side counters are not trusted.
 */
import { useCallback, useState } from "react";
import { Heart, Loader2, MessageCircle, Send, Share2, Sparkles, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useContentUpdates } from "@/hooks/useRealtimeSubscription";

function when(value: Date | string) {
  const delta = Math.max(0, Date.now() - new Date(value).getTime());
  const minutes = Math.floor(delta / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function FeedComments({ postId, count }: { postId: number; count: number }) {
  const [expanded, setExpanded] = useState(false);
  const [body, setBody] = useState("");
  const utils = trpc.useUtils();
  const comments = trpc.feed.listComments.useQuery({ postId, limit: 20 }, { enabled: expanded });
  const refresh = () => {
    void utils.feed.getFeed.invalidate();
    void utils.feed.listComments.invalidate({ postId, limit: 20 });
  };
  const create = trpc.feed.createComment.useMutation({
    onSuccess: () => {
      setBody("");
      toast.success("Comment recorded.");
      refresh();
    },
    onError: error => toast.error(error.message),
  });
  const remove = trpc.feed.deleteComment.useMutation({
    onSuccess: () => {
      toast.success("Comment deleted.");
      refresh();
    },
    onError: error => toast.error(error.message),
  });

  return <section className="mt-4 border-t border-white/10 pt-4">
    <button type="button" onClick={() => setExpanded(value => !value)} className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-bold text-slate-200 hover:bg-white/[0.06]">
      <MessageCircle className="h-4 w-4" /> {count} comment{count === 1 ? "" : "s"}
    </button>
    {expanded ? <div className="mt-4 space-y-3">
      <form onSubmit={event => { event.preventDefault(); if (body.trim()) create.mutate({ postId, body }); }} className="flex gap-2">
        <input value={body} onChange={event => setBody(event.target.value.slice(0, 1000))} maxLength={1000} required aria-label="Write a comment" placeholder="Write a comment" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500" />
        <button type="submit" disabled={create.isPending || !body.trim()} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-violet-200 px-3 py-2 text-sm font-black text-slate-950 disabled:opacity-55"><Send className="h-4 w-4" /> Post</button>
      </form>
      {comments.isLoading ? <p className="flex items-center gap-2 text-sm text-slate-400"><Loader2 className="h-4 w-4 animate-spin" /> Loading recorded comments…</p> : null}
      {comments.error ? <p className="text-sm text-rose-200">Comments could not be loaded. No comments are shown until the server confirms them.</p> : null}
      {comments.data?.length ? <div className="space-y-2">{comments.data.map(comment => <article key={comment.id} className="flex items-start justify-between gap-3 rounded-lg bg-white/[0.04] px-3 py-2.5"><div className="min-w-0"><p className="text-sm font-bold">{comment.authorName ?? "Account name unavailable"}</p><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-300">{comment.body}</p></div>{comment.isOwnedByViewer ? <button type="button" onClick={() => remove.mutate({ commentId: comment.id })} disabled={remove.isPending} aria-label="Delete your comment" className="shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-white/[0.08] hover:text-rose-200 disabled:opacity-50"><Trash2 className="h-4 w-4" /></button> : null}</article>)}</div> : comments.isSuccess ? <p className="text-sm text-slate-400">No recorded comments yet.</p> : null}
    </div> : null}
  </section>;
}

export default function SocialFeed() {
  const utils = trpc.useUtils();
  const feed = trpc.feed.getFeed.useQuery({ limit: 30, offset: 0 });
  const refresh = useCallback(() => void utils.feed.getFeed.invalidate(), [utils.feed.getFeed]);
  const liveUpdates = useContentUpdates("activity", refresh);
  const like = trpc.feed.likePost.useMutation({ onSuccess: result => { toast.success(result.liked ? "Post liked." : "You already liked this post."); refresh(); }, onError: error => toast.error(error.message) });
  const unlike = trpc.feed.unlikePost.useMutation({ onSuccess: result => { toast.success(result.unliked ? "Post unliked." : "You have not liked this post."); refresh(); }, onError: error => toast.error(error.message) });
  const share = trpc.feed.sharePost.useMutation({ onSuccess: () => { toast.success("Share recorded."); refresh(); }, onError: error => toast.error(error.message) });
  const sharePost = async (post: { id: number; title: string; description: string | null }) => {
    const url = `${window.location.origin}/social-feed#post-${post.id}`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: post.title, text: post.description || post.title, url });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        toast.error("The device share dialog could not be opened.");
        return;
      }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        toast.info("Share link copied. Choose where to post it.");
      } catch {
        toast.error("Copying the share link was unavailable in this browser.");
        return;
      }
    } else {
      toast.error("Browser sharing is unavailable. Copy this page’s URL to share it.");
      return;
    }
    share.mutate({ postId: post.id });
  };

  if (feed.isLoading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-200"><Loader2 className="h-5 w-5 animate-spin text-violet-200" /> Loading your authenticated feed…</main>;
  if (feed.error) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center px-4"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7"><h1 className="text-2xl font-bold">Social Feed is temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">Refresh to reload authenticated feed posts.</p></section></main>;
  const posts = feed.data ?? [];
  return <main className="mx-auto min-h-[70vh] w-full max-w-3xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Sparkles className="h-4 w-4" /> Community activity</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Social Feed</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Posts are ordered by server-recorded publish time. Reactions, shares, and comments are authenticated server records; Streama does not create social activity on an account’s behalf.</p><p className="mt-3 text-xs font-semibold text-slate-400">{liveUpdates.isConnected ? "Live feed updates connected" : "Live feed updates reconnecting"}</p></header>{posts.length ? <section className="mt-7 space-y-4">{posts.map(post => <article key={post.id} id={`post-${post.id}`} className="rounded-2xl border border-white/10 bg-slate-950/80 p-6"><div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-200/15"><Users className="h-5 w-5 text-violet-100" /></span><div><p className="font-bold">{post.authorName ?? "Account name unavailable"}</p><p className="mt-0.5 text-xs text-slate-500">{when(post.createdAt)} · {post.contentType}</p></div></div><h2 className="mt-5 text-lg font-bold">{post.title}</h2>{post.description ? <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">{post.description}</p> : null}<div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4"><button type="button" onClick={() => post.likedByViewer ? unlike.mutate({ postId: post.id }) : like.mutate({ postId: post.id })} disabled={like.isPending || unlike.isPending} aria-label={post.likedByViewer ? "Unlike post" : "Like post"} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold disabled:opacity-55 ${post.likedByViewer ? "bg-rose-200/15 text-rose-100" : "bg-white/[0.06] text-slate-200"}`}><Heart className="h-4 w-4" fill={post.likedByViewer ? "currentColor" : "none"} /> {post.likes}</button><button type="button" onClick={() => void sharePost(post)} disabled={share.isPending} className="inline-flex items-center gap-2 rounded-lg bg-white/[0.06] px-3 py-2 text-sm font-bold text-slate-200 disabled:opacity-55"><Share2 className="h-4 w-4" /> {post.shares} share{post.shares === 1 ? "" : "s"}</button></div><FeedComments postId={post.id} count={post.comments} /></article>)}</section> : <section className="mt-7 rounded-2xl border border-white/10 bg-slate-950/80 px-6 py-14 text-center"><Users className="mx-auto h-10 w-10 text-violet-200/70" /><h2 className="mt-4 text-xl font-bold">No social posts yet</h2><p className="mt-2 text-sm text-slate-400">When Streama members explicitly share music, videos, playlists, mixes, or group activity, posts will appear here.</p></section>}</main>;
}
