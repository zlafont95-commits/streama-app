/** PROPRIETARY AND CONFIDENTIAL — Streama © 2026 Zachary Lafontaine. */

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  BadgeCheck,
  Brush,
  Dna,
  Heart,
  HeartHandshake,
  House,
  Image,
  LockKeyhole,
  Package,
  PawPrint,
  Search,
  ShieldCheck,
  Shirt,
  Sparkles,
  Store,
  X,
  type LucideIcon,
} from "lucide-react";
import { Link } from "wouter";
import {
  filterPetMarketplaceItems,
  PET_MARKETPLACE_CATEGORIES,
  PET_MARKETPLACE_ITEMS,
  type PetMarketplaceCategoryId,
} from "@/lib/petMarketplaceCatalog";

const VISUALS: Record<
  (typeof PET_MARKETPLACE_ITEMS)[number]["visual"],
  { icon: LucideIcon; tint: string; field: string; halo: string }
> = {
  apparel: {
    icon: Shirt,
    tint: "text-rose-100",
    field: "from-rose-300/25 via-fuchsia-300/10 to-slate-950/40",
    halo: "bg-rose-200/20",
  },
  accessories: {
    icon: Package,
    tint: "text-amber-100",
    field: "from-amber-200/25 via-orange-300/10 to-slate-950/40",
    halo: "bg-amber-100/20",
  },
  customization: {
    icon: Brush,
    tint: "text-violet-100",
    field: "from-violet-300/25 via-fuchsia-300/10 to-slate-950/40",
    halo: "bg-violet-200/20",
  },
  habitat: {
    icon: House,
    tint: "text-emerald-100",
    field: "from-emerald-300/25 via-teal-300/10 to-slate-950/40",
    halo: "bg-emerald-200/20",
  },
  upgrades: {
    icon: Sparkles,
    tint: "text-cyan-100",
    field: "from-cyan-300/25 via-sky-300/10 to-slate-950/40",
    halo: "bg-cyan-200/20",
  },
  care: {
    icon: Heart,
    tint: "text-pink-100",
    field: "from-pink-300/25 via-rose-300/10 to-slate-950/40",
    halo: "bg-pink-200/20",
  },
  memecards: {
    icon: Image,
    tint: "text-fuchsia-100",
    field: "from-fuchsia-300/25 via-indigo-300/10 to-slate-950/40",
    halo: "bg-fuchsia-200/20",
  },
  companions: {
    icon: HeartHandshake,
    tint: "text-sky-100",
    field: "from-sky-300/25 via-cyan-300/10 to-slate-950/40",
    halo: "bg-sky-200/20",
  },
  breeding: {
    icon: Dna,
    tint: "text-lime-100",
    field: "from-lime-300/25 via-emerald-300/10 to-slate-950/40",
    halo: "bg-lime-200/20",
  },
};

function categoryLabel(
  category: (typeof PET_MARKETPLACE_ITEMS)[number]["category"]
) {
  return (
    PET_MARKETPLACE_CATEGORIES.find(item => item.id === category)?.label ??
    "Pet concept"
  );
}

export default function PetMarketplace() {
  const [category, setCategory] = useState<PetMarketplaceCategoryId>("all");
  const [search, setSearch] = useState("");
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const visibleItems = useMemo(
    () => filterPetMarketplaceItems(PET_MARKETPLACE_ITEMS, category, search),
    [category, search]
  );

  function resetFilters() {
    setCategory("all");
    setSearch("");
    setExpandedItem(null);
  }

  return (
    <main className="mx-auto min-h-[75vh] w-full max-w-7xl px-4 pb-16 pt-7 text-slate-100 sm:px-6 lg:px-8 lg:pt-10">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 text-xs font-medium text-slate-400 sm:text-sm"
      >
        <Link href="/companion" className="transition hover:text-cyan-100">
          Companion
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-slate-200">
          Marketplace
        </span>
      </nav>

      <header className="relative isolate overflow-hidden rounded-[2rem] border border-cyan-100/15 bg-[radial-gradient(ellipse_at_80%_18%,rgba(103,232,249,.16),transparent_30%),radial-gradient(ellipse_at_12%_90%,rgba(196,181,253,.12),transparent_34%),linear-gradient(135deg,#111827,#080d1a_70%)] p-6 shadow-[0_30px_90px_-50px_rgba(34,211,238,.35)] sm:p-9 lg:p-12">
        <div
          aria-hidden="true"
          className="absolute -right-6 -top-10 -z-10 h-64 w-64 rounded-full border border-cyan-100/10 sm:right-8 sm:top-2 sm:h-80 sm:w-80"
        />
        <div
          aria-hidden="true"
          className="absolute right-12 top-12 -z-10 h-36 w-36 rounded-full border border-cyan-100/10 sm:right-28 sm:top-20 sm:h-48 sm:w-48"
        />
        <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-center">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-100/[0.07] px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-100 sm:text-xs">
              <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" /> Demo ·
              gated
            </p>
            <h1 className="mt-5 text-4xl font-black leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-6xl">
              A little place for{" "}
              <span className="bg-gradient-to-r from-cyan-200 via-sky-100 to-violet-200 bg-clip-text text-transparent">
                every pet idea.
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">
              Browse a future-facing concept for companion style, cozy spaces,
              extras, MemeCards, pet exchange, and more. This is a sample
              catalog—not a live shop.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#catalog"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-cyan-200 px-5 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                Browse concepts{" "}
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/companion"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-bold text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100"
              >
                Meet your companion{" "}
                <PawPrint className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="relative mx-auto flex aspect-square w-full max-w-[17rem] items-center justify-center lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-[2.5rem] border border-cyan-100/15 bg-gradient-to-br from-cyan-100/[0.08] via-white/[0.02] to-violet-200/[0.08] shadow-2xl shadow-cyan-950/30 rotate-3"
            />
            <div
              aria-hidden="true"
              className="absolute inset-8 rounded-[2rem] border border-white/10 bg-slate-900/50 -rotate-3"
            />
            <div className="relative flex h-36 w-36 items-center justify-center rounded-[2.25rem] border border-cyan-100/20 bg-gradient-to-br from-cyan-200/15 to-violet-200/10 shadow-[0_0_70px_-22px_rgba(103,232,249,.5)] sm:h-40 sm:w-40">
              <Store
                className="h-16 w-16 text-cyan-100"
                strokeWidth={1.2}
                aria-hidden="true"
              />
              <Sparkles
                className="absolute -right-2 top-1 h-7 w-7 text-amber-100"
                aria-hidden="true"
              />
              <PawPrint
                className="absolute -bottom-2 -left-2 h-8 w-8 text-violet-100"
                aria-hidden="true"
              />
            </div>
            <p className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-slate-950/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300 sm:bottom-0 sm:text-[11px]">
              Concept catalog · no live listings
            </p>
          </div>
        </div>
      </header>

      <section
        aria-label="Marketplace demo status"
        className="mt-5 grid gap-4 rounded-2xl border border-amber-100/20 bg-amber-100/[0.045] p-5 sm:p-6 lg:grid-cols-[auto_1fr] lg:items-start"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-100/15 bg-amber-100/[0.08] text-amber-100">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-extrabold text-amber-50 sm:text-lg">
              Browse-only demo. No transaction can happen here.
            </h2>
            <span className="rounded-full border border-amber-100/20 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-100">
              Nothing for sale
            </span>
          </div>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-300">
            Every card is fictional and has no real price, owner, inventory, or
            availability. Real purchases and payments, MemeCard minting or
            trading, pet trading or transfers, breeding, wallets, contracts, and
            provider actions are unavailable.
          </p>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            This page uses static sample copy only. It does not read your
            account, companion, location, wallet, or collectible-readiness
            records.
          </p>
        </div>
      </section>

      <section
        id="catalog"
        className="mt-10 scroll-mt-6"
        aria-labelledby="catalog-title"
      >
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.17em] text-cyan-200">
              <Sparkles className="h-4 w-4" aria-hidden="true" /> The concept
              catalog
            </p>
            <h2
              id="catalog-title"
              className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl"
            >
              One browse. Every pet possibility.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Explore ideas for looks, comfort, care, collectibles, and future
              companion features.
            </p>
          </div>
          <label className="relative block w-full xl:max-w-sm">
            <span className="sr-only">Search demo concepts</span>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search the concept catalog"
              className="min-h-12 w-full rounded-xl border border-white/10 bg-slate-950/70 py-3 pl-10 pr-11 text-sm text-slate-100 outline-none placeholder:text-slate-500 transition focus:border-cyan-100/40 focus:ring-2 focus:ring-cyan-100/15"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </label>
        </div>

        <div
          className="mt-6 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by marketplace category"
        >
          {PET_MARKETPLACE_CATEGORIES.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.id}
              onClick={() => {
                setCategory(item.id);
                setExpandedItem(null);
              }}
              className={`min-h-10 rounded-full border px-4 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100 sm:text-sm ${category === item.id ? "border-cyan-100/40 bg-cyan-100 text-slate-950 shadow-[0_0_24px_-14px_rgba(103,232,249,.8)]" : "border-white/10 bg-white/[0.035] text-slate-300 hover:border-white/20 hover:bg-white/[0.075] hover:text-white"}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
          <p
            aria-live="polite"
            className="text-xs font-medium text-slate-400 sm:text-sm"
          >
            Showing{" "}
            <span className="font-bold text-slate-200">
              {visibleItems.length}
            </span>{" "}
            {visibleItems.length === 1 ? "concept" : "concepts"}{" "}
            <span className="text-slate-500">· sample catalog only</span>
          </p>
          {search || category !== "all" ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg px-2 text-xs font-bold text-cyan-100 transition hover:bg-cyan-100/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100"
            >
              Clear filters <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {visibleItems.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleItems.map(item => {
              const visual = VISUALS[item.visual];
              const ItemIcon = visual.icon;
              const expanded = expandedItem === item.id;
              const detailId = `marketplace-detail-${item.id}`;
              return (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-white/[0.09] bg-slate-950/55 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.17] hover:bg-slate-950/75"
                >
                  <div
                    className={`relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br ${visual.field}`}
                  >
                    <div
                      aria-hidden="true"
                      className={`absolute h-28 w-28 rounded-full blur-3xl ${visual.halo}`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute left-5 top-5 h-2 w-2 rounded-full bg-white/45"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute right-8 top-9 h-1.5 w-1.5 rounded-full bg-white/50"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute bottom-7 left-1/4 h-1.5 w-1.5 rounded-full bg-white/30"
                    />
                    <div className="relative grid h-20 w-20 place-items-center rounded-[1.65rem] border border-white/15 bg-slate-950/25 shadow-2xl backdrop-blur-sm transition duration-200 group-hover:scale-105">
                      <ItemIcon
                        className={`h-10 w-10 ${visual.tint}`}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-slate-950/55 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-100 backdrop-blur-sm">
                      {categoryLabel(item.category)}
                    </span>
                    <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-amber-100/20 bg-slate-950/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-amber-100 backdrop-blur-sm">
                      <LockKeyhole className="h-3 w-3" aria-hidden="true" />{" "}
                      Demo only
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-extrabold tracking-tight text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 min-h-12 text-sm leading-6 text-slate-400">
                      {item.description}
                    </p>
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <BadgeCheck
                          className="h-3.5 w-3.5 text-cyan-200/70"
                          aria-hidden="true"
                        />{" "}
                        Concept preview
                      </span>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={detailId}
                        onClick={() =>
                          setExpandedItem(expanded ? null : item.id)
                        }
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-extrabold text-cyan-100 transition hover:bg-cyan-100/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100"
                      >
                        {expanded ? "Close details" : "View details"}
                      </button>
                    </div>
                    {expanded ? (
                      <div
                        id={detailId}
                        className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.035] p-4"
                      >
                        <p className="text-sm leading-6 text-slate-300">
                          {item.detail}
                        </p>
                        <p className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-amber-100">
                          <LockKeyhole
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />{" "}
                          Not available to buy, mint, trade, transfer, or
                          activate
                        </p>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/50 px-5 py-12 text-center">
            <Search
              className="mx-auto h-8 w-8 text-slate-500"
              aria-hidden="true"
            />
            <h3 className="mt-4 text-lg font-bold text-white">
              No matching concepts
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Try another phrase or browse everything in the sample catalog.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-xl border border-cyan-100/20 px-4 py-2.5 text-sm font-bold text-cyan-100 transition hover:bg-cyan-100/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100"
            >
              Show all concepts
            </button>
          </div>
        )}
      </section>

      <section
        aria-labelledby="marketplace-gates-title"
        className="mt-10 rounded-3xl border border-violet-100/15 bg-gradient-to-br from-violet-200/[0.07] via-slate-950/80 to-cyan-200/[0.045] p-6 sm:p-8"
      >
        <div>
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.15em] text-violet-100">
            <LockKeyhole className="h-4 w-4" aria-hidden="true" /> Gated by
            design
          </p>
          <h2
            id="marketplace-gates-title"
            className="mt-3 text-xl font-black text-white sm:text-2xl"
          >
            The preview stops before any real-world action.
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
            Real commerce and ownership features require separate legal,
            provider, and account approvals. Existing collectible-readiness
            records remain private, off-chain, and untouched by this page.
          </p>
        </div>
      </section>

      <footer className="mt-7 flex flex-col gap-2 border-t border-white/[0.07] pt-5 text-xs leading-5 text-slate-500 sm:flex-row sm:items-start sm:justify-between">
        <p className="max-w-3xl">
          Static demo data only. Search and category filters stay in this page
          and are not saved. No companion, account, wallet, location, or
          readiness data is requested.
        </p>
        <p className="inline-flex shrink-0 items-center gap-2 font-bold text-slate-400">
          <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" /> No live
          commerce
        </p>
      </footer>
    </main>
  );
}
