import { trpc } from "@/lib/trpc";
import { useState } from "react";

export default function CreatorCatalogReview() {
  const utils = trpc.useUtils();
  const [noteById, setNoteById] = useState<Record<number, string>>({});
  const pending = trpc.creatorCatalog.pending.useQuery();
  const decide = trpc.creatorCatalog.decide.useMutation({
    onSuccess: () => utils.creatorCatalog.pending.invalidate(),
  });

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 text-slate-100">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-200">Administrator · private catalog review</p>
      <h1 className="mt-3 text-3xl font-black">Creator catalog approvals</h1>
      <p className="mt-4 max-w-3xl leading-7 text-slate-300">
        Creator records stay private until an administrator confirms the rights attestation and approves publication. This review does not publish files or grant playback rights by itself.
      </p>

      {pending.isLoading && <p className="mt-8 text-slate-400">Loading submitted catalog records…</p>}
      {pending.error && <p className="mt-8 text-rose-300">{pending.error.message}</p>}
      {!pending.isLoading && !pending.error && pending.data?.length === 0 && (
        <p className="mt-8 rounded-2xl border border-white/10 bg-slate-950/70 p-5 text-slate-400">No creator submissions are awaiting review.</p>
      )}

      <div className="mt-8 space-y-5">
        {pending.data?.map(item => (
          <article key={item.id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-bold">{item.title}</h2>
                <p className="text-sm text-slate-400">{item.creatorName} · {item.mediaType} · submitter #{item.ownerId}</p>
              </div>
              <span className="rounded-full bg-amber-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-200">Rights attested</span>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">{item.rightsStatement}</p>
            <textarea
              className="mt-4 min-h-20 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-sm text-slate-100"
              placeholder="Optional reviewer note"
              value={noteById[item.id] ?? ""}
              onChange={event => setNoteById(current => ({ ...current, [item.id]: event.target.value }))}
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <button disabled={decide.isPending} onClick={() => decide.mutate({ id: item.id, decision: "approved", note: noteById[item.id] })} className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 disabled:opacity-50">Approve record</button>
              <button disabled={decide.isPending} onClick={() => decide.mutate({ id: item.id, decision: "rejected", note: noteById[item.id] })} className="rounded-lg border border-rose-300/50 px-4 py-2 text-sm font-bold text-rose-200 disabled:opacity-50">Reject record</button>
              <button disabled={decide.isPending} onClick={() => decide.mutate({ id: item.id, decision: "revoked", note: noteById[item.id] })} className="rounded-lg border border-white/20 px-4 py-2 text-sm font-bold text-slate-200 disabled:opacity-50">Revoke publication</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
