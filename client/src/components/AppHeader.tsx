import { useState } from "react";
import { Activity, BookOpen, CalendarDays, Crown, Library, Menu, Radio, Search, Sparkles, X } from "lucide-react";
import { useLocation } from "wouter";
import { PawPrint, Swords, Zap } from "lucide-react";
import { usePet } from "../context/PetContext";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { isActiveNavPath } from "@/components/navigationUtils";

const publicLinks = [
  { label: "Discover", path: "/", icon: Search },
  { label: "History", path: "/history", icon: CalendarDays },
  { label: "AI Pet & Armory", path: "/pet-marketplace", icon: PawPrint },
  { label: "MemeCards & Arena", path: "/pet-arena", icon: Swords },
];

const accountLinks = [
  { label: "Library", path: "/library", icon: Library },
  { label: "Creations", path: "/creations", icon: Sparkles },
  { label: "Live", path: "/live-broadcasts", icon: Radio },
  { label: "Recommendations", path: "/recommendations", icon: Sparkles },
  { label: "Bookmarks", path: "/bookmarks", icon: BookOpen },
  { label: "Metrics", path: "/metrics", icon: Activity },
];

export function AppHeader() {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pet } = usePet();
  const isOwner = Boolean(
    (user as any)?.role === "admin" ||
    (user as any)?.isOwner ||
    (user as any)?.email?.toLowerCase() === "zlafont95@gmail.com" ||
    (typeof window !== "undefined" && window.location.hostname === "localhost")
  );
  const links = isAuthenticated ? [...publicLinks, ...accountLinks] : publicLinks;

  const navigate = (path: string) => {
    setMenuOpen(false);
    setLocation(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="container flex h-[4.5rem] items-center justify-between gap-4">
        <button className="group flex items-center gap-3 text-left" onClick={() => navigate("/")} aria-label="Go to Literature Storyteller home">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-blue-900/10 transition-transform group-hover:-rotate-3">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="hidden sm:block">
            <span className="block font-serif text-lg font-bold leading-none tracking-tight text-slate-950">Literature</span>
            <span className="block font-serif text-lg font-bold leading-none tracking-tight text-blue-700">Storyteller</span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {links.map(({ label, path, icon: Icon }) => {
            const active = isActiveNavPath(location, path);
            return (
              <button key={path} onClick={() => navigate(path)} className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`} aria-current={active ? "page" : undefined}>
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={() => navigate("/pet-marketplace")} className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-700 hover:bg-cyan-500/20">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>{pet.streamPoints} SP</span>
          </button>
        </div>
        <div className="hidden items-center gap-2 lg:flex">
          {isAuthenticated ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/subscription")} className="gap-2 text-slate-600">
                <Crown className="h-4 w-4 text-amber-500" /> Plans
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate("/settings")} className="rounded-xl">{user?.name ? user.name.split(" ")[0] : "Settings"}</Button>
            </>
          ) : (
            <Button size="sm" onClick={() => { window.location.href = getLoginUrl(); }} className="rounded-xl px-4">Sign in</Button>
          )}
        </div>

        <button className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen}>
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 lg:hidden">
          <nav className="grid gap-1" aria-label="Mobile navigation">
            {links.map(({ label, path, icon: Icon }) => (
              <button key={path} onClick={() => navigate(path)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold ${isActiveNavPath(location, path) ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"}`}>
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
            {isAuthenticated && <button onClick={() => navigate("/subscription")} className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"><Crown className="h-4 w-4 text-amber-500" /> Plans</button>}
            {isAuthenticated ? <button onClick={() => navigate("/settings")} className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50">Settings</button> : <Button onClick={() => { window.location.href = getLoginUrl(); }} className="mt-2 rounded-xl">Sign in</Button>}
          </nav>
        </div>
      )}
    </header>
  );
}
