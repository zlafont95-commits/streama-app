import { Calendar, Loader2, Music2, Sparkles, Trash2 } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function ListeningHistory() {
  const utils = trpc.useUtils();
  const historyQuery = trpc.history.getAll.useQuery({ limit: 100, offset: 0 });
  const clearHistory = trpc.history.clear.useMutation({
    onSuccess: async () => { await utils.history.getAll.invalidate(); toast.success("Listening history cleared"); },
    onError: error => toast.error(error.message || "History could not be cleared"),
  });
  const reflectionMutation = trpc.companion.reflect.useMutation({
    onSuccess: () => toast.success("Your companion reflection was saved."),
    onError: () => toast.error("Your reflection could not be saved. Please try again."),
  });
  const history = historyQuery.data?.history ?? [];
  const groupedHistory = history.reduce<Record<string, typeof history>>((groups, entry) => {
    const date = format(new Date(entry.playedAt), "MMMM dd, yyyy");
    (groups[date] ??= []).push(entry);
    return groups;
  }, {});

  if (historyQuery.isLoading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-200"><Loader2 className="h-5 w-5 animate-spin text-violet-200" /> Loading listening history…</main>;
  if (historyQuery.error) return <main className="mx-auto w-full max-w-4xl px-4 py-10 text-slate-100"><section className="rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7"><h1 className="text-2xl font-black">Listening history is temporarily unavailable.</h1><p className="mt-2 text-sm text-slate-300">No history changes were made. Refresh to try again.</p></section></main>;

  const confirmClear = () => {
    if (window.confirm("Clear all listening history for this account? This cannot be undone.")) clearHistory.mutate({});
  };

  return <main className="mx-auto w-full max-w-5xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="flex flex-wrap items-start justify-between gap-5"><div><p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><Calendar className="h-4 w-4" /> Your library</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Listening history</h1><p className="mt-3 text-sm leading-6 text-slate-300">{history.length} {history.length === 1 ? "entry" : "entries"} saved to your account. Replay and individual removal appear only when a persisted source supports them.</p></div>{history.length > 0 && <div className="flex flex-wrap gap-2"><button onClick={() => reflectionMutation.mutate()} disabled={reflectionMutation.isPending} className="inline-flex items-center gap-2 rounded-xl bg-violet-300/15 px-4 py-2.5 text-sm font-bold text-violet-100 hover:bg-violet-300/25 disabled:opacity-50"><Sparkles className="h-4 w-4" /> {reflectionMutation.isPending ? "Reflecting…" : "Reflect with Echoform"}</button><button onClick={confirmClear} disabled={clearHistory.isPending} className="inline-flex items-center gap-2 rounded-xl border border-rose-200/25 px-4 py-2.5 text-sm font-bold text-rose-100 hover:bg-rose-200/10 disabled:opacity-50"><Trash2 className="h-4 w-4" /> Clear history</button></div>}</header>{history.length === 0 ? <section className="mt-8 rounded-3xl border border-dashed border-white/15 p-10 text-center"><Calendar className="mx-auto h-10 w-10 text-white/20" /><h2 className="mt-4 text-xl font-black">No listening history yet</h2><p className="mt-2 text-sm text-slate-400">Play a published track, video, or podcast to create account-owned history.</p></section> : <div className="mt-8 space-y-7">{Object.entries(groupedHistory).map(([date, entries]) => <section key={date}><h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-slate-300"><Calendar className="h-4 w-4" /> {date}</h2><div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80 divide-y divide-white/10">{entries.map(entry => <article key={entry.id} className="flex items-center gap-4 px-4 py-4 sm:px-6"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-400" aria-label="Artwork unavailable"><Music2 className="h-5 w-5" /></div><div className="min-w-0 flex-1"><h3 className="truncate font-bold">{entry.songTitle}</h3><p className="mt-1 truncate text-sm text-slate-400">{entry.artist}{entry.album ? ` · ${entry.album}` : ""}</p><p className="mt-1 text-xs text-slate-500">Played {formatDistanceToNow(new Date(entry.playedAt), { addSuffix: true })}</p></div></article>)}</div></section>)}</div>}</main>;
}
