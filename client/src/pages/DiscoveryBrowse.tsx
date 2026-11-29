import { Compass, Music2, Search, Sparkles } from "lucide-react";
import { Link, useLocation } from "wouter";

const views = {
  "/genre-explorer": { title: "Genre explorer", description: "Browse becomes available as publishers add genre-tagged public catalog entries." },
  "/mood-playlists": { title: "Mood playlists", description: "Mood collections appear here only when a creator publishes them with supported metadata." },
  "/new-releases": { title: "New releases", description: "New public videos, podcasts, and playlists will appear here as they are published." },
  "/trending": { title: "Trending now", description: "A ranking will appear once Streama has a persisted, verifiable trend score. No ranking is shown before then." },
} as const;

export default function DiscoveryBrowse() {
  const [location] = useLocation();
  const view = views[location as keyof typeof views] ?? views["/genre-explorer"];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 text-slate-100 sm:px-6 lg:py-14">
      <header className="max-w-3xl">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200"><Compass className="h-4 w-4" /> Discovery</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">{view.title}</h1>
        <p className="mt-4 text-base leading-7 text-slate-300">{view.description}</p>
      </header>
      <nav className="mt-8 flex flex-wrap gap-2" aria-label="Discovery views">
        {Object.entries(views).map(([path, item]) => <Link key={path} href={path} className={`rounded-full px-4 py-2 text-sm font-semibold ${path === location ? "bg-cyan-200 text-slate-950" : "border border-white/15 bg-white/5 text-slate-200"}`}>{item.title}</Link>)}
      </nav>
      <section className="mt-8 rounded-3xl border border-white/10 bg-slate-950/80 px-6 py-12 text-center">
        <Sparkles className="mx-auto h-8 w-8 text-cyan-200" />
        <h2 className="mt-4 text-xl font-bold">No publishable discovery data yet</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-400">Streama does not create invented genres, moods, releases, or rankings. Use search or browse current public media while the catalog grows.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3"><Link href="/discover" className="inline-flex items-center gap-2 rounded-xl bg-cyan-200 px-4 py-2.5 font-bold text-slate-950"><Music2 className="h-4 w-4" />Discover public media</Link><Link href="/search" className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 font-bold text-slate-100"><Search className="h-4 w-4" />Search Streama</Link></div>
      </section>
    </main>
  );
}
