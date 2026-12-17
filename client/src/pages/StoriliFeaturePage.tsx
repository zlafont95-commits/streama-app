import StoriliLoreVault, { type LoreEntity } from "@/components/StoriliLoreVault";
import CommercialExportPackager from "@/components/CommercialExportPackager";
import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Sparkles,
  BookOpen,
  Play,
  Pause,
  Rewind,
  FastForward,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Sliders,
  ShieldCheck,
  Lock,
  CheckCircle2,
  ArrowLeft,
  Flame,
  Loader2,
} from "lucide-react";

interface NarrationBeat {
  index: number;
  title: string;
  emotionalArc?: string;
  hookLine?: string;
  text: string;
  visualCue?: string;
  durationSec: number;
}

export default function StoriliFeaturePage() {
  const [, setLocation] = useLocation();

  // Milton AI Story Input & Content Filter Toggles
  const [storyIdea, setStoryIdea] = useState("");
  const [loreEntities, setLoreEntities] = useState<LoreEntity[]>([]);
  const [formatType, setFormatType] = useState<"visual_novel" | "audio_drama" | "short_vertical" | "print_book">("audio_drama");
  const [genre, setGenre] = useState("Inspirational Drama");
  const [emotionalTone, setEmotionalTone] = useState<"uplifting_triumph" | "deep_catharsis" | "gritty_resilience" | "wonder_awe">("uplifting_triumph");
  const [motivationalIntensity, setMotivationalIntensity] = useState(9);
  const [artMedium, setArtMedium] = useState("Cinematic Oil & Light");
  const [pacing, setPacing] = useState<"slow_burn" | "balanced" | "fast_thriller">("fast_thriller");

  const [toggles, setToggles] = useState({
    cliffhangerHooks: true,
    sensoryImmersion: true,
    motivationalCatalyst: true,
    familySafeFilter: false,
  });

  // Active Story & Live Playback State
  const [storyTitle, setStoryTitle] = useState("Streama Storili — Live Narrative Stage");
  const [storyLogline, setStoryLogline] = useState("Share a story idea with Milton AI or select a book below to begin live narration.");
  const [beats, setBeats] = useState<NarrationBeat[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Book Summaries & Legal Gate State
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [summaryTab, setSummaryTab] = useState<"overview" | "plot" | "chapters" | "characters">("overview");
  const [publishOpen, setPublishOpen] = useState(false);
  const [rightsAttested, setRightsAttested] = useState(false);
  const [noUnauthorizedIp, setNoUnauthorizedIp] = useState(false);
  const [contentRating, setContentRating] = useState<"G" | "PG" | "13+" | "18+">("PG");
  const [licenseTier, setLicenseTier] = useState<"ALL_RIGHTS_RESERVED" | "PERSONAL_USE_ONLY" | "COMMERCIAL_RESALE">("COMMERCIAL_RESALE");
  const [certificateHash, setCertificateHash] = useState<string | null>(null);

  const { data: books = [] } = trpc.storiliMilton.listBooksWithDetailedSummaries.useQuery();
  const selectedBook = books.find((b: any) => b.bookId === selectedBookId) || books[0] || null;
  const activeBeat = beats[currentIdx] || null;

  const miltonMutation = trpc.storiliMilton.miltonCraftStory.useMutation({
    onSuccess: (res) => {
      setStoryTitle(res.storyTitle);
      setStoryLogline(res.logline);
      setBeats(res.beats);
      setCurrentIdx(0);
      setElapsedSec(0);
      setIsPlaying(true);
      toast.success(`Milton AI crafted "${res.storyTitle}" — starting live narration!`);
    },
    onError: (err) => toast.error(err.message),
  });

  const publishMutation = trpc.storiliMilton.authorizeAndPublish.useMutation({
    onSuccess: (res) => {
      setCertificateHash(res.certificateHash);
      setPublishOpen(false);
      toast.success("Story legally authorized & provenance certificate issued!");
    },
    onError: (err) => toast.error(err.message),
  });

  // Live SpeechSynthesis Narration Engine
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (!isPlaying || !activeBeat || isMuted) return;

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(activeBeat.text);
      utter.rate = playbackRate;
      utter.onend = () => handleSkipNext();
      window.speechSynthesis.speak(utter);
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isPlaying, currentIdx, activeBeat?.text, isMuted, playbackRate]);

  useEffect(() => {
    if (!isPlaying || !activeBeat) return;
    const t = setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 0.5 >= activeBeat.durationSec) {
          handleSkipNext();
          return 0;
        }
        return prev + 0.5;
      });
    }, 500);
    return () => clearInterval(t);
  }, [isPlaying, activeBeat, currentIdx, beats.length]);

  const handleRewind = () => {
    setElapsedSec((p) => {
      if (p <= 3 && currentIdx > 0) {
        setCurrentIdx((i) => Math.max(0, i - 1));
        return 0;
      }
      return Math.max(0, p - 15);
    });
  };

  const handleFastForward = () => {
    if (!activeBeat) return;
    setElapsedSec((p) => {
      if (p + 15 >= activeBeat.durationSec) {
        handleSkipNext();
        return 0;
      }
      return p + 15;
    });
  };

  const handleSkipPrev = () => {
    setElapsedSec(0);
    setCurrentIdx((i) => Math.max(0, i - 1));
  };

  const handleSkipNext = () => {
    setElapsedSec(0);
    setCurrentIdx((i) => {
      if (i + 1 < beats.length) return i + 1;
      setIsPlaying(false);
      return 0;
    });
  };

  const loadBookToStage = (book: any) => {
    if (!book) return;
    setStoryTitle(book.title);
    setStoryLogline(book.executiveOverview);
    setBeats([
      { index: 0, title: `${book.title} — Overview`, emotionalArc: "Literary Introduction", text: book.executiveOverview, durationSec: 16 },
      ...book.chapterOutline.map((ch: any, idx: number) => ({
        index: idx + 1,
        title: `Chapter ${ch.chapterNumber}: ${ch.heading}`,
        emotionalArc: "Narrative Progression",
        text: ch.summary,
        durationSec: 15,
      })),
    ]);
    setCurrentIdx(0);
    setElapsedSec(0);
    setIsPlaying(true);
  };

  const progressPct = activeBeat ? Math.min(100, Math.round((elapsedSec / activeBeat.durationSec) * 100)) : 0;
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-16">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/90 backdrop-blur px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setLocation("/")}
            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <Sparkles className="w-5 h-5 text-amber-400" />
          <div>
            <h1 className="font-bold text-sm sm:text-base tracking-wide">
              Streama Storili • Powered by Milton AI
            </h1>
            <p className="text-[11px] text-zinc-400">
              Interactive Story Studio, Live Audio/Visual Narrator & Authorized Publishing
            </p>
          </div>
        </div>

        <button
          onClick={() => setPublishOpen(true)}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs sm:text-sm flex items-center gap-2 transition"
        >
          <Lock className="w-4 h-4" />
          {certificateHash ? "Authorized & Certified" : "Authorize & Publish"}
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-8">
        {/* 1. Milton AI Story Idea Studio + Content Filter Toggles */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
                <Flame className="w-4 h-4" />
                <span>Ask Milton AI to Craft a Captivating Story</span>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                IP & Commercial Cleared
              </span>
            </div>

            <textarea
              rows={3}
              value={storyIdea}
              onChange={(e) => setStoryIdea(e.target.value)}
              placeholder="Enter any story idea (e.g., 'A washed-up runner enters one final midnight marathon to inspire his daughter')..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-sm focus:outline-none focus:border-amber-500"
            />

            {/* Content Filter Toggles */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                <span>Content & Storytelling Filter Toggles</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {(
                  [
                    { key: "cliffhangerHooks", label: "Cliffhanger Hooks" },
                    { key: "sensoryImmersion", label: "Sensory Immersion" },
                    { key: "motivationalCatalyst", label: "Motivational Fire" },
                    { key: "familySafeFilter", label: "Family-Safe Mode" },
                  ] as const
                ).map((item) => {
                  const active = toggles[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setToggles((t) => ({ ...t, [item.key]: !t[item.key] }))}
                      className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between ${
                        active
                          ? "bg-amber-500/15 border-amber-500/60 text-amber-200 font-medium"
                          : "bg-zinc-950 border-zinc-800 text-zinc-400"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          active ? "bg-amber-400" : "bg-zinc-700"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div>
                  <span className="text-zinc-400 block mb-1">Format</span>
                  <select
                    value={formatType}
                    onChange={(e) => setFormatType(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2"
                  >
                    <option value="audio_drama">Audio Drama</option>
                    <option value="visual_novel">Visual Novel</option>
                    <option value="short_vertical">9:16 Vertical Story</option>
                    <option value="print_book">Illustrated Book</option>
                  </select>
                </div>
                <div>
                  <span className="text-zinc-400 block mb-1">Emotional Arc</span>
                  <select
                    value={emotionalTone}
                    onChange={(e) => setEmotionalTone(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2"
                  >
                    <option value="uplifting_triumph">Uplifting Triumph</option>
                    <option value="gritty_resilience">Gritty Resilience</option>
                    <option value="deep_catharsis">Deep Catharsis</option>
                    <option value="wonder_awe">Wonder & Awe</option>
                  </select>
                </div>
                <div>
                  <span className="text-zinc-400 block mb-1">Pacing</span>
                  <select
                    value={pacing}
                    onChange={(e) => setPacing(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2"
                  >
                    <option value="fast_thriller">High-Retention Fast</option>
                    <option value="balanced">Balanced Narrative</option>
                    <option value="slow_burn">Slow-Burn Atmospheric</option>
                  </select>
                </div>
                <div>
                  <span className="text-zinc-400 block mb-1">
                    Motivation ({motivationalIntensity}/10)
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={motivationalIntensity}
                    onChange={(e) => setMotivationalIntensity(Number(e.target.value))}
                    className="w-full accent-amber-500 mt-2"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                if (!storyIdea.trim()) return toast.error("Enter a story idea for Milton first!");
                  : storyIdea;
                miltonMutation.mutate({
                  formatType,
                  genre,
                  emotionalTone,
                  motivationalIntensity,
                  artMedium,
                  pacing,
                  filterToggles: toggles,
                });
              }}
              disabled={miltonMutation.isPending}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition"
            >
              {miltonMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {miltonMutation.isPending
                ? "Milton AI is Crafting Your Story..."
                : "Generate & Narrate with Milton AI"}
            </button>
          </div>

          {/* 2. Live Audio & Visual Stage + Transport Controls */}
          <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div className="p-5 bg-gradient-to-br from-zinc-900 via-zinc-950 to-amber-950/30 flex-1 flex flex-col justify-center space-y-3">
              <div className="flex items-center justify-between text-[11px] text-amber-400 font-semibold uppercase tracking-wider">
                <span>{activeBeat ? activeBeat.title : "Live Narration Stage"}</span>
                <span>
                  {beats.length > 0 ? `Act ${currentIdx + 1}/${beats.length}` : "Ready"}
                </span>
              </div>

              <h2 className="text-base font-bold text-white">{storyTitle}</h2>
              {activeBeat?.hookLine && (
                <p className="text-xs italic text-amber-300/90">"{activeBeat.hookLine}"</p>
              )}

              <div className="p-4 rounded-xl bg-black/50 border border-white/10 text-sm leading-relaxed text-zinc-100 font-serif min-h-[140px] flex items-center">
                {activeBeat?.text || storyLogline}
              </div>

              {activeBeat?.visualCue && (
                <p className="text-[11px] text-zinc-400">
                  Visual Scene Cue: <span className="text-zinc-300">{activeBeat.visualCue}</span>
                </p>
              )}
            </div>

            {/* Scrubber & Rewind / Play / Pause / Fast-Forward / Skip Controls */}
            <div className="p-4 bg-zinc-950 border-t border-zinc-800 space-y-3">

              <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => setIsMuted((m) => !m)}
                  className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleSkipPrev}
                    disabled={currentIdx === 0}
                    title="Previous Scene"
                    className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 text-xs flex items-center gap-1"
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleRewind}
                    title="Rewind 15s"
                    className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs flex items-center gap-1"
                  >
                    <Rewind className="w-3.5 h-3.5" />
                    <span>-15s</span>
                  </button>
                  <button
                    onClick={() => setIsPlaying((p) => !p)}
                    disabled={beats.length === 0}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 font-bold text-xs flex items-center gap-1.5"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isPlaying ? "Pause" : "Play"}</span>
                  </button>
                  <button
                    onClick={handleFastForward}
                    title="Fast Forward 15s"
                    className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs flex items-center gap-1"
                  >
                    <span>+15s</span>
                    <FastForward className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleSkipNext}
                    disabled={beats.length === 0}
                    title="Skip Next Scene"
                    className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 text-xs flex items-center gap-1"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                </div>

                <select
                  value={playbackRate}
                  onChange={(e) => setPlaybackRate(Number(e.target.value))}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-xs"
                >
                  <option value={0.75}>0.75x</option>
                  <option value={1}>1.0x</option>
                  <option value={1.25}>1.25x</option>
                  <option value={1.5}>1.5x</option>
                </select>
              </div>
            </div>
          </div>
        </section>
        {/* Character & World Lore Vault (Option 1) */}
        <StoriliLoreVault entities={loreEntities} onChange={setLoreEntities} />

        {/* One-Click Commercial Export Packager (Option 3) */}
        <CommercialExportPackager
          storyTitle={storyTitle}
          storyLogline={storyLogline}
          beats={beats}
          loreEntities={loreEntities}
          certificateHash={certificateHash}
        />

        {/* 3. Available Books & Detailed Real Book Summaries */}
        <section className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Book Library & Detailed Real Book Summaries ({books.length})</span>
            </div>

            {books.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedBook?.bookId ?? ""}
                  onChange={(e) => setSelectedBookId(Number(e.target.value))}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs"
                >
                  {books.map((b: any) => (
                    <option key={b.bookId} value={b.bookId}>
                      {b.title} — {b.author}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => loadBookToStage(selectedBook)}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs"
                >
                  Narrate Book Live
                </button>
              </div>
            )}
          </div>

          {selectedBook ? (
            <div className="space-y-3 border-t border-zinc-800 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-sm text-white">{selectedBook.title}</h3>
                  <p className="text-xs text-zinc-400">
                    {selectedBook.author} • {selectedBook.genre} ({selectedBook.publicationEra})
                  </p>
                </div>
                <div className="flex gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800 text-xs">
                  {(["overview", "plot", "chapters", "characters"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setSummaryTab(tab)}
                      className={`px-2.5 py-1 rounded-md capitalize ${
                        summaryTab === tab ? "bg-zinc-800 text-amber-400 font-semibold" : "text-zinc-400"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {summaryTab === "overview" && (
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {selectedBook.executiveOverview}
                </p>
              )}
              {summaryTab === "plot" && (
                <ul className="space-y-1.5 text-xs text-zinc-300">
                  {selectedBook.plotBreakdown.map((p: string, i: number) => (
                    <li key={i} className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
                      {p}
                    </li>
                  ))}
                </ul>
              )}
              {summaryTab === "chapters" && (
                <div className="space-y-1.5 text-xs">
                  {selectedBook.chapterOutline.map((ch: any) => (
                    <div key={ch.chapterNumber} className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
                      <span className="font-semibold text-amber-400">
                        Chapter {ch.chapterNumber}: {ch.heading}
                      </span>
                      <p className="text-zinc-300 mt-0.5">{ch.summary}</p>
                    </div>
                  ))}
                </div>
              )}
              {summaryTab === "characters" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {selectedBook.keyCharacters.map((c: any) => (
                    <div key={c.name} className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
                      <div className="font-semibold text-white">{c.name}</div>
                      <div className="text-zinc-400">{c.role}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-zinc-400">
              No pre-loaded books found in `storiliDb` yet—use Milton AI above to generate and narrate an original story immediately!
            </p>
          )}

          {certificateHash && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs flex items-center gap-2 text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="font-mono break-all">
                Commercial Provenance Certificate: {certificateHash}
              </span>
            </div>
          )}
        </section>
      </main>

      {/* Legal & Commercial Authorization Modal */}
      {publishOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-base">
              <ShieldCheck className="w-5 h-5" />
              <span>Legal & Commercial Publishing Gate</span>
            </div>

            <div className="space-y-2.5 text-xs text-zinc-300">
              <label className="flex items-start gap-2 p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rightsAttested}
                  onChange={(e) => setRightsAttested(e.target.checked)}
                  className="mt-0.5 accent-amber-500"
                />
                <span>I own or hold commercial rights to all source ideas and media in this build.</span>
              </label>

              <label className="flex items-start gap-2 p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noUnauthorizedIp}
                  onChange={(e) => setNoUnauthorizedIp(e.target.checked)}
                  className="mt-0.5 accent-amber-500"
                />
                <span>This work contains no unauthorized third-party trademarks or copyrighted IP.</span>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={contentRating}
                  onChange={(e) => setContentRating(e.target.value as any)}
                  className="bg-zinc-950 border border-zinc-800 rounded-lg p-2"
                >
                  <option value="G">Rating: G</option>
                  <option value="PG">Rating: PG</option>
                  <option value="13+">Rating: 13+</option>
                  <option value="18+">Rating: 18+</option>
                </select>
                <select
                  value={licenseTier}
                  onChange={(e) => setLicenseTier(e.target.value as any)}
                  className="bg-zinc-950 border border-zinc-800 rounded-lg p-2"
                >
                  <option value="COMMERCIAL_RESALE">Commercial Resale</option>
                  <option value="PERSONAL_USE_ONLY">Personal Use Only</option>
                  <option value="ALL_RIGHTS_RESERVED">All Rights Reserved</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPublishOpen(false)}
                className="px-3 py-2 text-xs text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                disabled={!rightsAttested || !noUnauthorizedIp || publishMutation.isPending}
                onClick={() =>
                  publishMutation.mutate({
                    storyTitle,
                    storyIdea: storyIdea || storyTitle,
                    rightsAttested: true,
                    noUnauthorizedIpAttested: true,
                    contentRating,
                    commercialLicenseTier: licenseTier,
                  })
                }
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 font-semibold text-xs"
              >
                Sign & Issue Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
