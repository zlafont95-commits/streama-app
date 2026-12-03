/** PROPRIETARY AND CONFIDENTIAL — Streama © 2026 Zachary Lafontaine. */
import { Loader2, Scale, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";

export function LegalDocument({ kind }: { kind: "terms" | "privacy" }) {
  const documents = trpc.legal.documents.useQuery();
  if (documents.isLoading) return <main className="flex min-h-[55vh] items-center justify-center gap-3 text-slate-300"><Loader2 className="h-5 w-5 animate-spin text-fuchsia-200" /> Loading legal document…</main>;
  const document = documents.data?.[kind];
  const title = kind === "terms" ? "Terms & Conditions" : "Privacy Policy";
  const Icon = kind === "terms" ? Scale : ShieldCheck;
  return <main className="mx-auto min-h-[75vh] w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12"><header className="border-b border-white/10 pb-7"><p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.15em] text-fuchsia-200"><Icon className="h-4 w-4" /> Streama legal document</p><h1 className="mt-3 text-4xl font-black tracking-tight">{title}</h1><p className="mt-3 text-sm text-slate-400">Version {document?.version ?? "—"} · Effective November 29, 2026 · Draft pending qualified legal review before commercial launch.</p></header><article className="mt-8 space-y-8">{document?.sections.map(([heading, body]) => <section key={heading}><h2 className="text-xl font-black text-fuchsia-100">{heading}</h2><p className="mt-3 text-sm leading-7 text-slate-300">{body}</p></section>)}</article><footer className="mt-10 rounded-2xl border border-white/10 bg-slate-950/70 p-5 text-sm leading-6 text-slate-400">For questions about these drafts or privacy requests, contact <a href="mailto:zlafont95@gmail.com" className="font-bold text-fuchsia-100">zlafont95@gmail.com</a>.</footer></main>;
}
