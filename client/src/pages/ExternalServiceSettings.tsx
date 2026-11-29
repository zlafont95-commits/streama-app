/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * This page renders non-sensitive service readiness metadata only. It does not
 * accept, display, persist, or transmit API keys, tokens, webhook secrets, or
 * provider account identifiers from the browser.
 */

import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { CheckCircle2, CircleX, ExternalLink, KeyRound, Loader2, LockKeyhole, RefreshCw, ServerCog, ShieldCheck, TriangleAlert, Wifi } from "lucide-react";

function StatusPill({ configured }: { configured: boolean }) {
  return (
    <span className={configured ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-300/10 px-2.5 py-1 text-xs font-semibold text-emerald-200" : "inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 text-xs font-semibold text-amber-200"}>
      {configured ? <ShieldCheck className="h-3.5 w-3.5" /> : <TriangleAlert className="h-3.5 w-3.5" />}
      {configured ? "Secure settings present" : "Configuration required"}
    </span>
  );
}

type ConnectionResult = {
  state: "verified" | "configuration-required" | "unavailable" | "unable-to-verify";
  message: string;
};

function ConnectionResultMessage({ result }: { result?: ConnectionResult }) {
  if (!result) return null;
  const isVerified = result.state === "verified";
  return (
    <p className={isVerified ? "mt-3 flex items-start gap-2 text-xs leading-5 text-emerald-200" : "mt-3 flex items-start gap-2 text-xs leading-5 text-amber-200"} role="status" aria-live="polite">
      {isVerified ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <CircleX className="mt-0.5 h-4 w-4 shrink-0" />}
      {result.message}
    </p>
  );
}

export default function ExternalServiceSettings() {
  const { isAuthenticated, loading } = useAuth();
  const status = trpc.externalServiceAdmin.getConfigurationStatus.useQuery(undefined, { enabled: isAuthenticated });
  const [connectionResults, setConnectionResults] = useState<Record<string, ConnectionResult>>({});
  const connectionTest = trpc.externalServiceAdmin.testConnection.useMutation({
    onSuccess: result => setConnectionResults(previous => ({ ...previous, [result.serviceId]: result })),
    onError: (_, variables) => setConnectionResults(previous => ({
      ...previous,
      [variables.serviceId]: {
        state: "unable-to-verify",
        message: "The read-only connection check could not be completed. Confirm owner access and secure provider settings; no provider record was created or changed.",
      },
    })),
  });

  if (loading || status.isLoading) {
    return <main className="flex min-h-[520px] items-center justify-center px-5" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-cyan-300" /><span className="sr-only">Loading external-service configuration status</span></main>;
  }

  if (!isAuthenticated || status.isError || !status.data) {
    return <main className="mx-auto flex min-h-[520px] w-full max-w-3xl items-center px-5 py-12"><section className="w-full border border-border/60 bg-card/40 p-7 text-center"><LockKeyhole className="mx-auto h-8 w-8 text-amber-300" /><h1 className="mt-4 text-2xl font-semibold text-foreground">Owner access required</h1><p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">External service configuration status is available only to the Streama owner. Provider credentials remain protected even when this view is unavailable.</p></section></main>;
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-9 sm:px-6 lg:py-12">
      <header className="border-b border-border/60 pb-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-cyan-300"><ServerCog className="h-4 w-4" /> Owner control plane</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">External service settings</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Review safe configuration presence and the required activation steps for Streama providers. A test is always read-only: it never reveals credentials or creates payments, uploads, catalogue records, refunds, subscriptions, or provider configuration changes.</p>
          </div>
          <button type="button" onClick={() => void status.refetch()} disabled={status.isFetching} className="inline-flex items-center gap-2 border border-cyan-300/30 bg-cyan-300/10 px-4 py-2.5 text-sm font-semibold text-cyan-200 disabled:cursor-not-allowed disabled:opacity-60">
            <RefreshCw className={status.isFetching ? "h-4 w-4 animate-spin" : "h-4 w-4"} /> Refresh status
          </button>
        </div>
      </header>

      <section className="mt-7 border border-violet-300/25 bg-violet-300/[0.07] p-5" aria-label="Credential handling policy">
        <div className="flex gap-3"><LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-violet-200" /><div><h2 className="font-semibold text-foreground">Credential changes stay in managed secure settings</h2><p className="mt-1.5 text-sm leading-6 text-muted-foreground">{status.data.credentialManagement.rule} Update a provider only through <strong className="font-semibold text-violet-200">{status.data.credentialManagement.location}</strong>, then restart or redeploy through the approved production process and perform the listed verification step.</p></div></div>
      </section>

      <section className="mt-7 grid gap-4 md:grid-cols-2" aria-label="External service configuration status">
        {status.data.services.map(service => (
          <article key={service.id} className="flex min-h-[278px] flex-col border border-border/60 bg-card/40 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground"><KeyRound className="h-3.5 w-3.5" /> External provider</p><h2 className="mt-2 text-xl font-semibold text-foreground">{service.name}</h2></div><StatusPill configured={service.secureSettingsPresent} /></div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{service.description}</p>
            <dl className="mt-4 space-y-3 border-t border-border/60 pt-4 text-sm"><div><dt className="font-medium text-cyan-200">Secure setting names</dt><dd className="mt-1 leading-5 text-muted-foreground">{service.requiredSecretNames.join(" · ")}</dd></div><div><dt className="font-medium text-amber-200">Activation gate</dt><dd className="mt-1 leading-5 text-muted-foreground">{service.activationGate}</dd></div></dl>
            <ConnectionResultMessage result={connectionResults[service.id]} />
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4"><p className="max-w-sm text-xs leading-5 text-muted-foreground">{service.verificationStep}</p><div className="flex flex-wrap items-center gap-3"><button type="button" onClick={() => connectionTest.mutate({ serviceId: service.id })} disabled={connectionTest.isPending} className="inline-flex items-center gap-1.5 border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"><Wifi className={connectionTest.isPending && connectionTest.variables?.serviceId === service.id ? "h-3.5 w-3.5 animate-pulse" : "h-3.5 w-3.5"} />{connectionTest.isPending && connectionTest.variables?.serviceId === service.id ? "Testing…" : "Test connection"}</button>{service.consoleUrl ? <a href={service.consoleUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-200 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">Provider console <ExternalLink className="h-3.5 w-3.5" /></a> : <span className="text-xs font-medium text-muted-foreground">Commercial onboarding required</span>}</div></div>
          </article>
        ))}
      </section>
    </main>
  );
}
