import { useMemo, useState } from "react";
import { Library, ListMusic, Loader2, Music2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

type LibraryType = "all" | "track" | "playlist";
type SortOrder = "added" | "name" | "recent" | "plays";

export default function PlaylistLibrary() {
  const [type, setType] = useState<LibraryType>("all");
  const [sortBy, setSortBy] = useState<SortOrder>("added");
  const queryInput = useMemo(() => ({ type, sortBy, limit: 50, offset: 0 }), [sortBy, type]);
  const library = trpc.playlistLibrary.getLibrary.useQuery(queryInput);
  const stats = trpc.playlistLibrary.getLibraryStats.useQuery();
  if (library.isLoading || stats.isLoading) return <main className="flex min-h-[420px] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-violet-200" /></main>;
  if (library.error || stats.error) return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Library unavailable</h1><p className="mt-3 text-slate-300">Your saved tracks and playlists could not be loaded. Please retry shortly.</p></main>;
  const items = library.data?.items ?? [];
  const summary = stats.data;
  return <main className="mx-auto w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="max-w-3xl"><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Library className="h-4 w-4" /> Personal library</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Saved music & playlists</h1><p className="mt-3 text-sm leading-6 text-slate-300">Your library reflects only tracks you have liked and playlists you have created. Nothing is generated for display.</p></header><section className="mt-8 grid gap-4 sm:grid-cols-3"><Stat label="Saved items" value={summary?.totalItems ?? 0} /><Stat label="Liked tracks" value={summary?.likedTracks ?? 0} /><Stat label="Playlists" value={summary?.playlists ?? 0} /></section><div className="mt-8 flex flex-wrap gap-3"><label className="sr-only" htmlFor="library-type">Library type</label><select id="library-type" value={type} onChange={event => setType(event.target.value as LibraryType)} className="rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm"><option value="all">All saved items</option><option value="track">Liked tracks</option><option value="playlist">Playlists</option></select><label className="sr-only" htmlFor="library-sort">Sort library</label><select id="library-sort" value={sortBy} onChange={event => setSortBy(event.target.value as SortOrder)} className="rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm"><option value="added">Recently saved</option><option value="name">Name</option><option value="recent">Recently played</option><option value="plays">Most played</option></select></div><section className="mt-5 divide-y divide-white/10 rounded-2xl border border-white/10 bg-slate-950/80 px-5"><h2 className="sr-only">Library entries</h2>{items.length ? items.map(item => <article key={item.id} className="flex items-center gap-4 py-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-200/10 text-violet-100">{item.type === "playlist" ? <ListMusic className="h-5 w-5" /> : <Music2 className="h-5 w-5" />}</div><div className="min-w-0 flex-1"><h3 className="truncate font-semibold">{item.title}</h3>{item.subtitle && <p className="mt-1 truncate text-sm text-slate-400">{item.subtitle}</p>}</div><div className="text-right text-xs text-slate-500"><p>{item.playCount ? `${item.playCount} plays` : item.type === "playlist" ? "Playlist" : "Saved track"}</p><p className="mt-1">{new Date(item.addedAt).toLocaleDateString()}</p></div></article>) : <div className="py-14 text-center"><Library className="mx-auto h-9 w-9 text-slate-500" /><p className="mt-3 font-semibold">No saved items in this view</p><p className="mt-1 text-sm text-slate-400">Like a published track or create a playlist to add authentic content to your library.</p></div>}</section></main>;
}

function Stat({ label, value }: { label: string; value: number }) {
  return <article className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><p className="text-3xl font-black">{value.toLocaleString()}</p><p className="mt-1 text-sm text-slate-400">{label}</p></article>;
}
