/** PROPRIETARY AND CONFIDENTIAL — Streama © 2026 Zachary Lafontaine. */
import { useState } from "react";
import { FileCheck2, Loader2, Scale, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

export default function LegalAcceptanceGate() {
  const { isAuthenticated, loading } = useAuth();
  const [location] = useLocation();
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const utils = trpc.useUtils();
  const canShow = isAuthenticated && !["/terms", "/privacy-policy"].includes(location);
  const status = trpc.legal.status.useQuery(undefined, { enabled: canShow, retry: false });
  const accept = trpc.legal.accept.useMutation({
    onSuccess: async () => { await utils.legal.status.invalidate(); toast.success("Your Streama legal acknowledgement has been recorded."); },
    onError: error => toast.error(error.message || "Your acknowledgement could not be recorded."),
  });
  const requiresMaterialUpdateAcceptance = Boolean(status.data?.acceptance && !status.data?.accepted);
  if (loading || !canShow || status.isLoading || status.data?.accepted) return null;
  if (status.error) return <div className="fixed inset-x-4 bottom-4 z-[80] mx-auto max-w-xl rounded-2xl border border-rose-300/25 bg-slate-950 p-5 text-sm text-slate-300"><p className="font-bold text-rose-100">Legal acknowledgement is temporarily unavailable.</p><p className="mt-2">Refresh before continuing with authenticated Streama services.</p></div>;
  return <div role="dialog" aria-modal="true" aria-labelledby="legal-acceptance-title" className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"><section className="w-full max-w-2xl rounded-3xl border border-fuchsia-200/25 bg-slate-950 p-6 shadow-2xl sm:p-8"><p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.15em] text-fuchsia-200"><FileCheck2 className="h-4 w-4" /> {requiresMaterialUpdateAcceptance ? "Terms updated" : "Before you continue"}</p><h2 id="legal-acceptance-title" className="mt-3 text-2xl font-black text-slate-100">{requiresMaterialUpdateAcceptance ? "Review the updated Streama terms." : "Review and accept Streama’s current terms."}</h2><p className="mt-3 text-sm leading-6 text-slate-300">{requiresMaterialUpdateAcceptance ? "A material policy version changed since your last acknowledgement. Review both documents and agree again before affected Streama services continue." : "These are versioned product drafts for the Streama services you choose to use, including AI, companion, payment, and Pet MemeCard features. Provider-gated marketplace, payout, print, and grading services remain unavailable until separately verified."}</p><div className="mt-5 space-y-3"><label className="flex cursor-pointer gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6 text-slate-300"><input checked={termsAccepted} onChange={event => setTermsAccepted(event.target.checked)} type="checkbox" className="mt-1 h-4 w-4 accent-fuchsia-200" /><span><Scale className="mr-1 inline h-4 w-4 text-fuchsia-200" />I have read and agree to the <Link href="/terms" className="font-bold text-fuchsia-100 underline">Terms & Conditions</Link>.</span></label><label className="flex cursor-pointer gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6 text-slate-300"><input checked={privacyAccepted} onChange={event => setPrivacyAccepted(event.target.checked)} type="checkbox" className="mt-1 h-4 w-4 accent-fuchsia-200" /><span><ShieldCheck className="mr-1 inline h-4 w-4 text-fuchsia-200" />I have read the <Link href="/privacy-policy" className="font-bold text-fuchsia-100 underline">Privacy Policy</Link> and understand my available controls.</span></label></div><button onClick={() => accept.mutate({ acceptTerms: true, acceptPrivacy: true })} disabled={!termsAccepted || !privacyAccepted || accept.isPending} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-fuchsia-200 px-5 py-3 text-sm font-black text-slate-950 disabled:cursor-not-allowed disabled:opacity-50">{accept.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileCheck2 className="h-4 w-4" />} {requiresMaterialUpdateAcceptance ? "Agree to updates and continue" : "Agree and continue"}</button></section></div>;
}
