import { Heart, Loader2, Music2, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function LikedSongs() {
  const utils = trpc.useUtils();
  const likedSongs = trpc.likedSongs.getAll.useQuery({ limit: 100, offset: 0 });
  const unlike = trpc.likedSongs.unlike.useMutation({
    onSuccess: async () => { await utils.likedSongs.getAll.invalidate(); toast.success("Removed from liked songs"); },
    onError: error => toast.error(error.message || "Song could not be removed"),
  });
  const songs = likedSongs.data?.songs ?? [];

  if (likedSongs.isLoading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-200"><Loader2 className="h-5 w-5 animate-spin text-rose-200" /> Loading liked songs…</main>;
  if (likedSongs.error) return <main className="mx-auto w-full max-w-4xl px-4 py-10 text-slate-100"><section className="rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7"><h1 className="text-2xl font-black">Liked songs are temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">No library changes were made. Refresh to try again.</p></section></main>;

  return <main className="mx-auto w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-rose-200"><Heart className="h-4 w-4" /> Your library</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Liked songs</h1><p className="mt-3 text-sm leading-6 text-slate-300">{songs.length} {songs.length === 1 ? "song" : "songs"} saved to your account. Playback and playlist actions appear only when a persisted source supports them.</p></header>{songs.length === 0 ? <section className="mt-8 rounded-3xl border border-dashed border-white/15 p-10 text-center"><Heart className="mx-auto h-10 w-10 text-white/20" /><h2 className="mt-4 text-xl font-black">No liked songs yet</h2><p className="mt-2 text-sm text-slate-400">Like a published track to add it to this account-owned library.</p></section> : <section className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80"><div className="divide-y divide-white/10">{songs.map(song => <article key={song.id} className="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-6"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-400" aria-label="Artwork unavailable"><Music2 className="h-5 w-5" /></div><div className="min-w-0 flex-1"><h2 className="truncate font-bold">{song.songTitle}</h2><p className="mt-1 truncate text-sm text-slate-400">{song.artist}{song.album ? ` · ${song.album}` : ""}</p><p className="mt-1 text-xs text-slate-500">Saved {formatDistanceToNow(new Date(song.likedAt), { addSuffix: true })}</p></div><button onClick={() => unlike.mutate({ songId: song.songId })} disabled={unlike.isPending} className="inline-flex items-center gap-2 rounded-xl border border-rose-200/25 px-3 py-2 text-sm font-semibold text-rose-100 hover:bg-rose-200/10 disabled:opacity-50"><Trash2 className="h-4 w-4" /> Remove</button></article>)}</div></section>}</main>;
}
