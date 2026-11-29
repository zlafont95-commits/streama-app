import { Compass, Disc3, ListMusic, Radio, Video } from "lucide-react";
import { Link } from "wouter";

const destinations = [
  { href: "/discover", icon: Compass, title: "Discover", description: "Explore only published Streama content and current discovery results." },
  { href: "/music", icon: Disc3, title: "Music library", description: "Browse the live published track catalog when music is available." },
  { href: "/videos", icon: Video, title: "Video library", description: "Browse live published videos without simulated recommendations." },
  { href: "/podcasts", icon: Radio, title: "Podcast library", description: "Browse live published podcasts and episode collections." },
  { href: "/playlists", icon: ListMusic, title: "Your playlists", description: "Create and collaborate on account-owned playlists." },
];

export default function ExploreMusic() {
  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="max-w-3xl">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200"><Compass className="h-4 w-4" /> Explore</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Find your next Streama experience</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">Choose a live Streama library or discovery workflow. This page does not invent charts, genres, or catalog items when they are unavailable.</p>
      </header>
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Explore music destinations">
        {destinations.map(({ href, icon: Icon, title, description }) => (
          <Link key={href} href={href} className="group rounded-2xl border border-white/10 bg-slate-950/80 p-5 outline-none transition-colors hover:border-cyan-200/45 hover:bg-cyan-200/[0.06] focus-visible:ring-2 focus-visible:ring-cyan-200">
            <Icon className="h-6 w-6 text-cyan-200" />
            <h2 className="mt-5 text-lg font-bold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
