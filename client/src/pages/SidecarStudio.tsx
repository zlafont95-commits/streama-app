import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  Clipboard,
  FileText,
  LockKeyhole,
  MessageSquareText,
  PackagePlus,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  formatProductDraft,
  formatSocialDraft,
  type SidecarProductDraft,
  type SidecarSocialDraft,
} from "@/lib/sidecarStudio";

type Workspace = "product" | "social";

const initialProduct: SidecarProductDraft = {
  name: "",
  tagline: "",
  price: "",
  description: "",
  benefits: ["", "", ""],
};

const initialSocial: SidecarSocialDraft = {
  platform: "Instagram",
  channel: "Feed post",
  caption: "",
  callToAction: "",
  hashtags: "",
};

const fieldClass = "mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-slate-950/55 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-200/60 focus:outline-none focus:ring-2 focus:ring-cyan-200/20";
const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-bold transition hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 disabled:cursor-not-allowed disabled:opacity-50";

function downloadDraft(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function SidecarStudio() {
  const [workspace, setWorkspace] = useState<Workspace>("product");
  const [product, setProduct] = useState(initialProduct);
  const [social, setSocial] = useState(initialSocial);
  const [copied, setCopied] = useState(false);

  const productPreview = useMemo(() => formatProductDraft(product), [product]);
  const socialPreview = useMemo(() => formatSocialDraft(social), [social]);
  const preview = workspace === "product" ? productPreview : socialPreview;

  const updateProduct = <K extends keyof SidecarProductDraft>(key: K, value: SidecarProductDraft[K]) => {
    setProduct(current => ({ ...current, [key]: value }));
  };

  const updateBenefit = (index: number, value: string) => {
    setProduct(current => ({ ...current, benefits: current.benefits.map((benefit, itemIndex) => itemIndex === index ? value : benefit) }));
  };

  const updateSocial = <K extends keyof SidecarSocialDraft>(key: K, value: SidecarSocialDraft[K]) => {
    setSocial(current => ({ ...current, [key]: value }));
  };

  const copyPreview = async () => {
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(preview);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const resetWorkspace = () => {
    if (workspace === "product") setProduct(initialProduct);
    else setSocial(initialSocial);
    setCopied(false);
  };

  return (
    <main className="streama-route-stage min-h-[80vh] px-4 pb-16 pt-7 text-slate-100 sm:px-6 lg:px-8 lg:pt-10">
      <div className="mx-auto max-w-7xl">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-medium text-slate-400 sm:text-sm">
          <Link href="/integrations" className="min-h-11 inline-flex items-center transition hover:text-cyan-100">Integrations</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-slate-200">Sidecar Studio</span>
        </nav>

        <header className="streama-home-hero relative overflow-hidden rounded-[2rem] border p-6 sm:p-9 lg:p-11">
          <div className="relative z-10 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="inline-flex min-h-11 items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-100/[0.07] px-3.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-cyan-100 sm:text-xs">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Local creative workspace
              </p>
              <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-200/20 bg-amber-100/[0.06] px-3.5 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-100 sm:text-xs">
                <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" /> Review required
              </span>
            </div>
            <h1 className="mt-5 text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl">Shape the idea before it ships.</h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">
              Build a useful product concept and a social post draft side by side. Everything here is local to this browser session: no Shopify or social account is connected, and nothing can be published from this workspace.
            </p>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 h-64 w-64 rounded-full border border-cyan-200/10 bg-cyan-300/[0.04] blur-sm" />
          <div aria-hidden="true" className="pointer-events-none absolute right-24 top-16 h-28 w-28 rounded-full border border-violet-200/10 bg-violet-300/[0.05]" />
        </header>

        <section aria-label="Sidecar availability boundary" className="mt-5 rounded-2xl border border-amber-100/20 bg-amber-100/[0.045] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-100" aria-hidden="true" />
            <div>
              <h2 className="text-base font-extrabold text-amber-50 sm:text-lg">Local drafts only — no real provider actions.</h2>
              <p className="mt-2 max-w-5xl text-sm leading-6 text-slate-300">This Streama surface does not call the separate Sidecar runtime, accept credentials, access Shopify, connect social accounts, or publish. Public-distribution app setup, provider approval, account authorization, and the live Worker remain on hold.</p>
            </div>
          </div>
        </section>

        <section className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(20rem,.95fr)]" aria-label="Sidecar creative studio">
          <div className="glass-surface rounded-3xl p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-cyan-200"><Palette className="h-4 w-4" aria-hidden="true" /> Draft workspace</p>
                <h2 className="mt-2 text-2xl font-black text-white">Make the brief tangible</h2>
              </div>
              <button type="button" onClick={resetWorkspace} className={`${buttonClass} bg-white/[0.03] text-slate-300`}><RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset</button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-slate-950/35 p-1.5" role="tablist" aria-label="Draft type">
              <button type="button" role="tab" aria-selected={workspace === "product"} onClick={() => setWorkspace("product")} className={`min-h-11 rounded-xl px-3 py-2.5 text-sm font-bold transition ${workspace === "product" ? "bg-cyan-200 text-slate-950" : "text-slate-300 hover:bg-white/[0.07]"}`}><PackagePlus className="mr-2 inline h-4 w-4" aria-hidden="true" /> Product concept</button>
              <button type="button" role="tab" aria-selected={workspace === "social"} onClick={() => setWorkspace("social")} className={`min-h-11 rounded-xl px-3 py-2.5 text-sm font-bold transition ${workspace === "social" ? "bg-violet-200 text-slate-950" : "text-slate-300 hover:bg-white/[0.07]"}`}><MessageSquareText className="mr-2 inline h-4 w-4" aria-hidden="true" /> Social post</button>
            </div>

            {workspace === "product" ? (
              <div className="mt-6 space-y-4" role="tabpanel" aria-label="Product concept editor">
                <div className="grid gap-4 sm:grid-cols-[1fr_1fr_8rem]">
                  <label className="text-sm font-bold text-slate-200">Product name<input className={fieldClass} value={product.name} onChange={event => updateProduct("name", event.target.value)} /></label>
                  <label className="text-sm font-bold text-slate-200">Tagline<input className={fieldClass} value={product.tagline} onChange={event => updateProduct("tagline", event.target.value)} /></label>
                  <label className="text-sm font-bold text-slate-200">Price idea<input className={fieldClass} value={product.price} onChange={event => updateProduct("price", event.target.value)} /></label>
                </div>
                <label className="block text-sm font-bold text-slate-200">Description<textarea className={`${fieldClass} min-h-32 resize-y leading-6`} value={product.description} onChange={event => updateProduct("description", event.target.value)} /></label>
                <fieldset>
                  <legend className="text-sm font-bold text-slate-200">Key benefits <span className="font-normal text-slate-400">(editable talking points)</span></legend>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">{product.benefits.map((benefit, index) => <input key={index} aria-label={`Benefit ${index + 1}`} className={fieldClass.replace("mt-2 ", "")} value={benefit} onChange={event => updateBenefit(index, event.target.value)} />)}</div>
                </fieldset>
              </div>
            ) : (
              <div className="mt-6 space-y-4" role="tabpanel" aria-label="Social post editor">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-bold text-slate-200">Platform<select className={fieldClass} value={social.platform} onChange={event => updateSocial("platform", event.target.value)}><option>Instagram</option><option>TikTok</option><option>Threads</option><option>X</option><option>LinkedIn</option></select></label>
                  <label className="text-sm font-bold text-slate-200">Format<select className={fieldClass} value={social.channel} onChange={event => updateSocial("channel", event.target.value)}><option>Feed post</option><option>Short caption</option><option>Announcement</option><option>Community note</option></select></label>
                </div>
                <label className="block text-sm font-bold text-slate-200">Caption<textarea className={`${fieldClass} min-h-32 resize-y leading-6`} value={social.caption} onChange={event => updateSocial("caption", event.target.value)} /></label>
                <label className="block text-sm font-bold text-slate-200">Call to action<input className={fieldClass} value={social.callToAction} onChange={event => updateSocial("callToAction", event.target.value)} /></label>
                <label className="block text-sm font-bold text-slate-200">Hashtags <span className="font-normal text-slate-400">(space-separated)</span><input className={fieldClass} value={social.hashtags} onChange={event => updateSocial("hashtags", event.target.value)} /></label>
              </div>
            )}
          </div>

          <aside className="streama-home-panel rounded-3xl border p-5 sm:p-7" data-home-tone={workspace === "product" ? "cyan" : "violet"}>
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div><p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-violet-200"><FileText className="h-4 w-4" aria-hidden="true" /> Review preview</p><h2 className="mt-2 text-2xl font-black text-white">Ready for a human pass</h2></div>
              <span className="rounded-full border border-amber-200/20 bg-amber-100/[0.07] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-amber-100">Local</span>
            </div>
            <div className="relative z-10 mt-6 rounded-2xl border border-white/10 bg-slate-950/55 p-5 shadow-inner"><pre className="max-h-[25rem] overflow-auto whitespace-pre-wrap break-words font-sans text-sm leading-6 text-slate-200">{preview}</pre></div>
            <div className="relative z-10 mt-5 grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={copyPreview} className={`${buttonClass} bg-cyan-200 text-slate-950 hover:bg-cyan-100`}><Clipboard className="h-4 w-4" aria-hidden="true" /> {copied ? "Copied locally" : "Copy draft"}</button>
              <button type="button" onClick={() => downloadDraft(workspace === "product" ? "sidecar-product-concept.txt" : "sidecar-social-draft.txt", preview)} className={`${buttonClass} bg-white/[0.05] text-slate-100`}><ArrowDownToLine className="h-4 w-4" aria-hidden="true" /> Download .txt</button>
            </div>
            <p className="relative z-10 mt-4 flex items-start gap-2 text-xs leading-5 text-slate-400"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" /> Copy uses your browser clipboard; download saves a text file. Neither creates a product, sends a post, or changes any account.</p>
          </aside>
        </section>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-xs leading-5 text-slate-400 sm:px-5"><span>Sidecar production surfaces remain held pending the required public app and provider approvals.</span><Link href="/integrations" className="inline-flex min-h-11 items-center gap-2 font-bold text-cyan-200 hover:text-cyan-100">View integrations <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></footer>
      </div>
    </main>
  );
}
