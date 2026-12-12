import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, Database, Gauge, Loader2, RefreshCw, Timer, Zap } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";

const ranges = [
  { hours: 24, label: "24 hours" },
  { hours: 168, label: "7 days" },
  { hours: 720, label: "30 days" },
];

function formatMs(value: number) {
  if (value < 1000) return `${Math.round(value)} ms`;
  return `${(value / 1000).toFixed(1)} s`;
}

function formatEventLabel(eventType: string) {
  if (eventType === "cache_hit") return "Cache hit";
  if (eventType === "cache_miss") return "Generated";
  return "Generation error";
}

export default function VisualMetrics() {
  const { isAuthenticated, loading } = useAuth();
  const [hours, setHours] = useState(24);
  const { data, isLoading, isFetching, refetch } = trpc.visuals.getPrefetchMetrics.useQuery({ hours }, { enabled: isAuthenticated, refetchInterval: 60_000 });

  useEffect(() => {
    if (!loading && !isAuthenticated) window.location.href = getLoginUrl();
  }, [isAuthenticated, loading]);

  const timeline = useMemo(() => data?.timeline ?? [], [data?.timeline]);
  const summary = data?.summary;

  if (loading || (isAuthenticated && isLoading)) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50/40">
      <AppHeader />
      <main className="container mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-blue-700"><Activity className="h-3.5 w-3.5" /> Playback operations</div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950">Visual performance</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">Track how often upcoming scenes are ready before playback needs them, and how long generation takes when the cache misses.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {ranges.map((range) => <Button key={range.hours} variant={hours === range.hours ? "default" : "outline"} size="sm" onClick={() => setHours(range.hours)}>{range.label}</Button>)}
            <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} aria-label="Refresh metrics"><RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} /></Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Cache hit rate" value={`${Math.round((summary?.cacheHitRate ?? 0) * 100)}%`} detail={`${summary?.cacheHits ?? 0} scenes served instantly`} icon={<Database className="h-5 w-5" />} tone="blue" />
          <MetricCard label="Average generation" value={formatMs(summary?.averageGenerationMs ?? 0)} detail={`${summary?.cacheMisses ?? 0} generated scenes`} icon={<Timer className="h-5 w-5" />} tone="violet" />
          <MetricCard label="Prefetch latency" value={formatMs(summary?.averagePrefetchMs ?? 0)} detail="Background scene generation" icon={<Zap className="h-5 w-5" />} tone="emerald" />
          <MetricCard label="Generation errors" value={String(summary?.errors ?? 0)} detail={`${summary?.total ?? 0} tracked events`} icon={<AlertTriangle className="h-5 w-5" />} tone={summary?.errors ? "amber" : "slate"} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
          <Card className="border-slate-200/80 shadow-sm">
            <CardHeader className="flex flex-row items-start justify-between gap-4"><div><CardTitle>Cache readiness over time</CardTitle><CardDescription>Daily scene events in the selected window.</CardDescription></div><Gauge className="h-5 w-5 text-blue-600" /></CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                {timeline.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={timeline} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}><defs><linearGradient id="totalFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} /><stop offset="95%" stopColor="#2563eb" stopOpacity={0} /></linearGradient><linearGradient id="hitFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.22} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} /><Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 10px 30px rgba(15,23,42,.08)" }} /><Area type="monotone" dataKey="total" name="All events" stroke="#2563eb" fill="url(#totalFill)" strokeWidth={2} /><Area type="monotone" dataKey="cacheHits" name="Cache hits" stroke="#10b981" fill="url(#hitFill)" strokeWidth={2} /></AreaChart></ResponsiveContainer> : <EmptyState text="Metrics will appear after the first visual playback session." />}
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200/80 shadow-sm"><CardHeader><CardTitle>What these numbers mean</CardTitle><CardDescription>How to read playback readiness.</CardDescription></CardHeader><CardContent className="space-y-5 text-sm leading-6 text-slate-600"><InfoRow icon={<Database className="h-4 w-4 text-blue-600" />} title="Cache hit rate" text="Higher is better: the scene was already available when requested." /><InfoRow icon={<Timer className="h-4 w-4 text-violet-600" />} title="Generation latency" text="Time spent creating and storing a new scene after a miss." /><InfoRow icon={<Zap className="h-4 w-4 text-emerald-600" />} title="Prefetch latency" text="Includes time waiting in the background queue plus generation." /></CardContent></Card>
        </div>

        <Card className="mt-6 border-slate-200/80 shadow-sm"><CardHeader><CardTitle>Recent scene events</CardTitle><CardDescription>The latest 20 foreground and background visual requests.</CardDescription></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead><tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500"><th className="pb-3 font-semibold">Event</th><th className="pb-3 font-semibold">Source</th><th className="pb-3 font-semibold">Duration</th><th className="pb-3 font-semibold">Queue wait</th><th className="pb-3 text-right font-semibold">Time</th></tr></thead><tbody>{data?.recent?.length ? data.recent.map((event, index) => <tr key={`${event.createdAt}-${index}`} className="border-b border-slate-100 last:border-0"><td className="py-3 font-medium text-slate-800"><span className={`mr-2 inline-block h-2 w-2 rounded-full ${event.eventType === "cache_hit" ? "bg-emerald-500" : event.eventType === "generation_error" ? "bg-rose-500" : "bg-blue-500"}`} />{formatEventLabel(event.eventType)}</td><td className="py-3 capitalize text-slate-600">{event.source}</td><td className="py-3 text-slate-600">{formatMs(event.durationMs)}</td><td className="py-3 text-slate-600">{formatMs(event.queueWaitMs)}</td><td className="py-3 text-right text-slate-500">{new Date(event.createdAt).toLocaleString()}</td></tr>) : <tr><td colSpan={5}><EmptyState text="No scene events in this window yet." /></td></tr>}</tbody></table></div></CardContent></Card>
        <p className="mt-5 text-xs text-slate-500">Metrics refresh automatically every minute. Recording is best-effort and never blocks narration or visual playback.</p>
      </main>
    </div>
  );
}

function MetricCard({ label, value, detail, icon, tone }: { label: string; value: string; detail: string; icon: React.ReactNode; tone: "blue" | "violet" | "emerald" | "amber" | "slate" }) {
  const tones = { blue: "bg-blue-50 text-blue-700", violet: "bg-violet-50 text-violet-700", emerald: "bg-emerald-50 text-emerald-700", amber: "bg-amber-50 text-amber-700", slate: "bg-slate-100 text-slate-600" };
  return <Card className="border-slate-200/80 shadow-sm"><CardContent className="p-5"><div className={`mb-5 flex h-10 w-10 items-center justify-center rounded-2xl ${tones[tone]}`}>{icon}</div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold tracking-tight text-slate-950">{value}</p><p className="mt-2 text-xs text-slate-500">{detail}</p></CardContent></Card>;
}

function InfoRow({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return <div className="flex gap-3"><div className="mt-1">{icon}</div><div><p className="font-semibold text-slate-800">{title}</p><p className="mt-1">{text}</p></div></div>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="flex h-full min-h-36 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-500">{text}</div>;
}
