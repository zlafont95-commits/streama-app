/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Search intentionally returns only public playlists, public videos, and
 * published podcasts. Private libraries and listening history are excluded.
 */
import { FormEvent, useMemo, useState } from "react";
import { Filter, Loader2, Search, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";

const CONTENT_FILTERS = [
  { label: "All public content", value: "all" },
  { label: "Playlists", value: "playlist" },
  { label: "Videos", value: "video" },
  { label: "Podcasts", value: "podcast" },
] as const;

type ContentFilter = (typeof CONTENT_FILTERS)[number]["value"];

export default function AdvancedSearch() {
  const [draft, setDraft] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [contentFilter, setContentFilter] = useState<ContentFilter>("all");
  const [genreFilter, setGenreFilter] = useState("");
  const [artistFilter, setArtistFilter] = useState("");
  const [startYear, setStartYear] = useState("");
  const [endYear, setEndYear] = useState("");
  const [sortBy, setSortBy] = useState<"relevance" | "popularity" | "date">("relevance");
  const persistedFilters = useMemo(() => {
    const genre = genreFilter.trim();
    const artist = artistFilter.trim();
    const min = Number(startYear);
    const max = Number(endYear);
    const year = Number.isInteger(min) && Number.isInteger(max) && min >= 1 && min <= max ? { min, max } : undefined;
    const filters = { ...(genre ? { genre: [genre] } : {}), ...(artist ? { artist: [artist] } : {}), ...(year ? { year } : {}) };
    return Object.keys(filters).length ? filters : undefined;
  }, [artistFilter, endYear, genreFilter, startYear]);
  const searchInput = useMemo(() => ({
    query: submittedQuery,
    searchType: "advanced" as const,
    contentTypes: contentFilter === "all" ? undefined : [contentFilter],
    filters: persistedFilters,
    limit: 30,
    sortBy,
  }), [contentFilter, persistedFilters, sortBy, submittedQuery]);
  const results = trpc.advancedSearch.advancedSearch.useQuery(searchInput, { enabled: submittedQuery.trim().length >= 2, staleTime: 15_000 });

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedQuery(draft.trim());
  };

  return <main className="streama-page-shell mx-auto min-h-[65vh] w-full max-w-7xl px-4 py-5 text-slate-100 sm:px-6 lg:py-8">
    <header className="glass-hero-panel relative overflow-hidden rounded-3xl border border-cyan-300/15 px-5 py-7 sm:px-7 sm:py-9"><div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-300/10 blur-3xl" /><div className="relative max-w-3xl"><p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-cyan-200"><Search className="h-4 w-4" /> Public content discovery</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Find what is ready to play.</h1><p className="mt-3 text-sm leading-6 text-slate-300">Searches use Streama’s public database content. Your private playlists, likes, and listening history are not included.</p></div></header>
    <form onSubmit={submitSearch} className="glass-control-panel mt-7 rounded-3xl border border-white/10 p-4 sm:p-5"><div className="flex flex-col gap-3 sm:flex-row"><label className="sr-only" htmlFor="advanced-search-query">Search public Streama content</label><input id="advanced-search-query" value={draft} onChange={event => setDraft(event.target.value)} minLength={2} maxLength={200} placeholder="Search public playlists, videos, or podcasts" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm outline-none ring-cyan-300/40 placeholder:text-slate-400 focus:ring-2" /><button className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-200 to-sky-300 px-5 py-3 text-sm font-black text-slate-950 shadow-[0_12px_28px_rgba(103,232,249,0.18)]"><Search className="h-4 w-4" /> Search</button></div><div className="mt-4 flex flex-wrap items-center gap-2"><Filter className="h-4 w-4 text-slate-400" />{CONTENT_FILTERS.map(filter => <button key={filter.value} type="button" onClick={() => setContentFilter(filter.value)} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${contentFilter === filter.value ? "bg-violet-300 text-slate-950 shadow-[0_8px_18px_rgba(196,181,253,0.18)]" : "bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]"}`}>{filter.label}</button>)}</div><div className="mt-4 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 xl:grid-cols-5"><input value={genreFilter} onChange={event => setGenreFilter(event.target.value)} maxLength={100} placeholder="Exact genre" aria-label="Exact genre filter" className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-sm placeholder:text-slate-400" /><input value={artistFilter} onChange={event => setArtistFilter(event.target.value)} maxLength={200} placeholder="Exact artist" aria-label="Exact artist filter" className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-sm placeholder:text-slate-400" /><input value={startYear} onChange={event => setStartYear(event.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" placeholder="Start year" aria-label="Start year filter" className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-sm placeholder:text-slate-400" /><input value={endYear} onChange={event => setEndYear(event.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" placeholder="End year" aria-label="End year filter" className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-sm placeholder:text-slate-400" /><select value={sortBy} onChange={event => setSortBy(event.target.value as typeof sortBy)} aria-label="Result sort order" className="rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm"><option value="relevance">Best match</option><option value="popularity">Most popular</option><option value="date">Newest</option></select></div><p className="mt-3 text-xs text-slate-400">Genre and artist filters use exact values from the public catalog. A year filter applies only when both years are valid.</p></form>
    {!submittedQuery ? <section className="glass-control-panel mt-7 rounded-3xl border border-white/10 px-6 py-12 text-center"><Search className="mx-auto h-10 w-10 text-cyan-200/70" /><h2 className="mt-4 text-xl font-bold">Start with two or more characters</h2><p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-400">Filter by type to search Streama’s currently public catalog without exposing private user activity.</p></section> : results.isLoading ? <section className="glass-control-panel mt-7 flex min-h-64 items-center justify-center gap-3 rounded-3xl border border-white/10 text-slate-300"><Loader2 className="h-5 w-5 animate-spin text-cyan-200" /> Searching public Streama content…</section> : results.error ? <section className="mt-7 rounded-3xl border border-rose-300/25 bg-rose-300/10 p-6"><h2 className="font-bold text-rose-100">Search is temporarily unavailable.</h2><p className="mt-2 text-sm text-slate-300">Please adjust your query or try again shortly.</p></section> : <section className="mt-7"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Results for “{submittedQuery}”</h2><span className="glass-status-chip rounded-full px-3 py-1 text-sm text-slate-300">{results.data?.length ?? 0} found</span></div>{results.data?.length ? <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{results.data.map(result => <article key={result.id} className="glass-content-card flex min-h-52 flex-col rounded-3xl border border-white/10 p-5"><div className="flex items-start justify-between gap-3"><span className="rounded-full bg-cyan-200/10 px-2.5 py-1 text-xs font-bold capitalize text-cyan-100">{result.type}</span><span className="text-xs text-slate-500">{Math.round(result.relevanceScore * 100)}% match</span></div><h3 className="mt-5 text-lg font-bold">{result.title}</h3><p className="mt-2 flex-1 text-sm leading-6 text-slate-300">{result.description || "Public Streama content"}</p>{result.image ? <p className="mt-4 truncate text-xs text-slate-500">Artwork available</p> : null}</article>)}</div> : <div className="glass-control-panel mt-4 rounded-3xl border border-white/10 px-6 py-10 text-center"><h3 className="font-bold">No public results found.</h3><p className="mt-2 text-sm text-slate-400">Try a broader title, artist, category, or a different content type.</p></div>}</section>}
    <p className="mt-8 flex gap-2 text-xs leading-5 text-slate-400"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-200" /> Search indexes only public playlists, public videos, and published podcasts; private user libraries remain excluded.</p>
  </main>;
}
