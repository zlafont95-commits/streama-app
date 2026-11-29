import { useEffect } from 'react';
import { ArrowRight, CheckCircle2, MessageCircle, PlayCircle, Users } from 'lucide-react';

export interface UseCaseLandingProps {
  eyebrow: string;
  title: string;
  metaDescription: string;
  headline: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  highlights: Array<{ title: string; description: string }>;
  steps: string[];
  faqs: Array<{ question: string; answer: string }>;
}

const icons = [PlayCircle, Users, MessageCircle];

export default function UseCaseLanding(props: UseCaseLandingProps) {
  useEffect(() => {
    const previousTitle = document.title;
    const existingMeta = document.querySelector('meta[name="description"]');
    const previousDescription = existingMeta?.getAttribute('content') ?? '';
    document.title = props.title;
    const meta = existingMeta ?? document.createElement('meta');
    meta.setAttribute('name', 'description');
    meta.setAttribute('content', props.metaDescription);
    if (!existingMeta) document.head.appendChild(meta);

    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.dataset.streamaSchema = 'use-case';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: props.faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })),
    });
    document.head.appendChild(schema);
    return () => { document.title = previousTitle; meta.setAttribute('content', previousDescription); schema.remove(); };
  }, [props.faqs, props.metaDescription, props.title]);

  return <main className="mx-auto w-full max-w-6xl space-y-14 px-4 py-10 sm:px-6 lg:py-16">
    <section className="grid gap-8 rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-500/15 via-slate-950 to-fuchsia-500/10 p-7 sm:p-10 lg:grid-cols-[1.15fr_.85fr] lg:p-14">
      <div className="space-y-6"><p className="text-sm font-semibold uppercase tracking-[.18em] text-cyan-300">{props.eyebrow}</p><h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">{props.headline}</h1><p className="max-w-2xl text-base leading-7 text-white/75 sm:text-lg">{props.description}</p><div className="flex flex-wrap gap-3"><a href={props.primaryCta.href} className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300">{props.primaryCta.label}<ArrowRight className="h-4 w-4" /></a><a href={props.secondaryCta.href} className="rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">{props.secondaryCta.label}</a></div></div>
      <div className="grid content-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-5">{props.highlights.slice(0, 3).map((item, index) => { const Icon = icons[index]; return <div key={item.title} className="flex gap-3 rounded-xl bg-white/[.05] p-4"><Icon className="mt-.5 h-5 w-5 shrink-0 text-cyan-300" /><div><h2 className="font-semibold text-white">{item.title}</h2><p className="mt-1 text-sm leading-6 text-white/65">{item.description}</p></div></div>; })}</div>
    </section>
    <section><p className="text-sm font-semibold uppercase tracking-[.18em] text-cyan-300">How it works</p><h2 className="mt-2 text-3xl font-bold text-white">Make the next stream a shared moment</h2><div className="mt-6 grid gap-4 md:grid-cols-3">{props.steps.map((step, index) => <article key={step} className="rounded-2xl border border-white/10 bg-white/[.035] p-5"><p className="text-sm font-bold text-cyan-300">0{index + 1}</p><p className="mt-3 leading-7 text-white/80">{step}</p></article>)}</div></section>
    <section className="grid gap-4 md:grid-cols-2">{props.highlights.slice(3).map(item => <article key={item.title} className="rounded-2xl border border-white/10 bg-white/[.035] p-6"><h2 className="font-semibold text-white">{item.title}</h2><p className="mt-2 leading-7 text-white/65">{item.description}</p></article>)}</section>
    <section className="rounded-3xl border border-white/10 bg-white/[.035] p-7 sm:p-10"><p className="text-sm font-semibold uppercase tracking-[.18em] text-cyan-300">Questions, answered</p><div className="mt-6 grid gap-5 md:grid-cols-2">{props.faqs.map(faq => <article key={faq.question}><h2 className="font-semibold text-white">{faq.question}</h2><p className="mt-2 text-sm leading-6 text-white/65">{faq.answer}</p></article>)}</div></section>
    <section className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-cyan-400/20 bg-cyan-400/10 p-7 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-bold text-white">Ready to stream together?</h2><p className="mt-2 text-sm text-white/70">Discover, share, and participate in the next shared media moment.</p></div><a href={props.primaryCta.href} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-100">{props.primaryCta.label}<CheckCircle2 className="h-4 w-4" /></a></section>
  </main>;
}
