/** PROPRIETARY AND CONFIDENTIAL — Streama © 2026 Zachary Lafontaine. */
import { Loader2, Scale, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";

export function LegalDocument({ kind }: { kind: "terms" | "privacy" }) {
  const documents = trpc.legal.documents.useQuery();
  if (documents.isLoading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-300"><Loader2 className="h-5 w-5 animate-spin text-fuchsia-200" /> Loading legal document…</main>;
  if (documents.error) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center justify-center px-4 py-10"><section className="w-full rounded-2xl border border-rose-300/25 bg-rose-300/10 p-7 text-slate-100" role="alert"><h1 className="text-2xl font-bold">We could not load this legal document.</h1><p className="mt-2 text-sm text-slate-300">The requested document could not be retrieved. Please try again later.</p></section></main>;
  const document = documents.data?.[kind];
  const title = kind === "terms" ? "Terms & Conditions" : "Privacy Policy";
  const Icon = kind === "terms" ? Scale : ShieldCheck;
  if (!document) return <main className="mx-auto flex min-h-[55vh] w-full max-w-3xl items-center justify-center px-4 py-10"><section className="w-full rounded-2xl border border-amber-200/25 bg-amber-200/10 p-7 text-slate-100" role="status"><h1 className="text-2xl font-bold">{title} is not available.</h1><p className="mt-2 text-sm text-slate-300">The requested legal document is not currently available. No legal text has been substituted.</p></section></main>;
  return <main className="mx-auto min-h-[75vh] w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="border-b border-white/10 pb-7"><p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.15em] text-fuchsia-200"><Icon className="h-4 w-4" /> Streama legal document</p><h1 className="mt-3 text-4xl font-black tracking-tight">{title}</h1><p className="mt-3 text-sm text-slate-400">Version {document?.version ?? "—"} · Effective August 23, 2026 · Draft pending qualified legal review before commercial launch.</p></header><article className="mt-8 space-y-8">{document?.sections.map(([heading, body]) => <section key={heading}><h2 className="text-xl font-black text-fuchsia-100">{heading}</h2><p className="mt-3 text-sm leading-7 text-slate-300">{body}</p></section>)}</article><footer className="mt-10 rounded-2xl border border-white/10 bg-slate-950/70 p-5 text-sm leading-6 text-slate-400">For questions about these drafts or privacy requests, contact <a href="mailto:zlafont95@gmail.com" className="font-bold text-fuchsia-100">zlafont95@gmail.com</a>.</footer></main>;
}
