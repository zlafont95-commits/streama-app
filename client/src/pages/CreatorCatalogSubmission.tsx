/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 * Creator submissions remain private until a rights-review decision is recorded.
 */
import { trpc } from "@/lib/trpc";
import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";

const MAX_CREATOR_MEDIA_BYTES = 25 * 1024 * 1024;
type MediaType = "track" | "video" | "podcast";

function readFileAsBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("The selected file could not be read."));
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.readAsDataURL(file);
  });
}

export default function CreatorCatalogSubmission() {
  const utils = trpc.useUtils();
  const mine = trpc.creatorCatalog.mine.useQuery();
  const submit = trpc.creatorCatalog.uploadAndSubmit.useMutation({ onSuccess: () => utils.creatorCatalog.mine.invalidate() });
  const [mediaType, setMediaType] = useState<MediaType>("track");
  const [title, setTitle] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [rightsStatement, setRightsStatement] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [attested, setAttested] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!file || !attested) return setError("Select a supported file and confirm that you control the rights to submit it.");
    if (file.size > MAX_CREATOR_MEDIA_BYTES) return setError("Creator media is limited to 25 MB per submission.");
    if ((mediaType === "video") !== file.type.startsWith("video/")) return setError("The selected file type must match the selected catalog type.");
    try {
      await submit.mutateAsync({ mediaType, title, creatorName, rightsStatement, fileData: await readFileAsBase64(file), fileName: file.name, mimeType: file.type as "audio/mpeg" });
      setTitle(""); setCreatorName(""); setRightsStatement(""); setFile(null); setAttested(false);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "The private submission could not be saved.");
    }
  }

  return <main className="mx-auto max-w-4xl px-5 py-12 text-slate-100">
    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-200">Creator catalog · private review</p>
    <h1 className="mt-3 text-3xl font-black">Submit rights-owned media</h1>
    <p className="mt-4 max-w-3xl leading-7 text-slate-300">Submissions are kept private for rights review. Streama does not show a public media preview or publish playback before an administrator approves the record.</p>
    <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-2xl border border-white/10 bg-slate-950/70 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">Catalog type<select value={mediaType} onChange={e => setMediaType(e.target.value as MediaType)} className="mt-2 w-full rounded-lg border border-white/15 bg-slate-900 p-2 text-slate-100"><option value="track">Track</option><option value="video">Video</option><option value="podcast">Podcast</option></select></label>
        <label className="text-sm font-semibold">Creator / rights holder<input required value={creatorName} onChange={e => setCreatorName(e.target.value)} className="mt-2 w-full rounded-lg border border-white/15 bg-slate-900 p-2 text-slate-100" /></label>
      </div>
      <label className="block text-sm font-semibold">Title<input required value={title} onChange={e => setTitle(e.target.value)} className="mt-2 w-full rounded-lg border border-white/15 bg-slate-900 p-2 text-slate-100" /></label>
      <label className="block text-sm font-semibold">Media file (max 25 MB; MP3, WAV, M4A, OGG, MP4, or WebM)<input required type="file" accept="audio/mpeg,audio/wav,audio/mp4,audio/ogg,video/mp4,video/webm" onChange={e => setFile(e.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm text-slate-300" /></label>
      <label className="block text-sm font-semibold">Rights statement<textarea required minLength={20} value={rightsStatement} onChange={e => setRightsStatement(e.target.value)} className="mt-2 min-h-28 w-full rounded-lg border border-white/15 bg-slate-900 p-2 text-slate-100" placeholder="Explain your ownership or authority to submit and distribute this work." /></label>
      <label className="flex gap-3 text-sm leading-6 text-slate-300"><input checked={attested} onChange={e => setAttested(e.target.checked)} type="checkbox" className="mt-1" />I attest that I own or control all rights necessary to submit this media, and I understand it will remain private until approved.</label>
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      {submit.isSuccess && <p className="text-sm text-emerald-200">Submission received for private rights review.</p>}
      <button disabled={submit.isPending} className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 disabled:opacity-50">{submit.isPending ? "Submitting privately…" : "Submit for review"}</button>
    </form>
    <section className="mt-10"><h2 className="text-xl font-bold">Your submissions</h2>{mine.isLoading ? <div className="mt-4 flex items-center gap-2 text-sm text-slate-400" aria-busy="true"><Loader2 className="h-4 w-4 animate-spin" />Loading private catalog records…</div> : mine.isError ? <p role="alert" className="mt-4 rounded-xl border border-rose-200/20 bg-rose-200/[0.05] p-4 text-sm text-rose-100">Private submission records could not be loaded. No unverified records are shown.</p> : mine.data?.length ? <ul className="mt-4 space-y-3">{mine.data.map(item => <li key={item.id} className="rounded-xl border border-white/10 bg-slate-950/60 p-4"><strong>{item.title}</strong><span className="ml-2 text-sm text-slate-400">{item.moderationStatus}</span></li>)}</ul> : <p className="mt-4 rounded-xl border border-dashed border-white/15 p-4 text-sm text-slate-400">You have not submitted any private catalog records yet.</p>}</section>
  </main>;
}
