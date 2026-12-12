import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { BarChart3, LockKeyhole, ServerCog, ShieldCheck, UsersRound, WalletCards } from "lucide-react";

function Metric({ label, value, icon: Icon }: { label: string; value: string | number; icon: typeof UsersRound }) {
  return (
    <div className="border border-border/60 bg-card/40 p-5">
      <div className="flex items-center justify-between text-muted-foreground"><span className="text-sm">{label}</span><Icon className="h-4 w-4" /></div>
      <p className="mt-3 text-2xl font-semibold text-foreground">{value}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, loading, isAuthenticated } = useAuth();
  const isAdmin = user?.role === "admin";
  const overview = trpc.adminAnalytics.getDashboardOverview.useQuery(undefined, { enabled: isAuthenticated && isAdmin });

  if (loading) return <main className="p-6 text-sm text-muted-foreground">Checking account permissions…</main>;
  if (!isAuthenticated || !isAdmin) {
    return (
      <main className="mx-auto max-w-2xl p-6 sm:p-10">
        <div className="border border-border/60 bg-card/40 p-7 text-center">
          <LockKeyhole className="mx-auto h-8 w-8 text-muted-foreground" />
          <h1 className="mt-4 text-xl font-semibold">Administrator access required</h1>
          <p className="mt-2 text-sm text-muted-foreground">Platform metrics are available only to accounts with the Streama administrator role.</p>
        </div>
      </main>
    );
  }
  if (overview.isLoading) return <main className="p-6 text-sm text-muted-foreground">Loading platform metrics…</main>;
  if (overview.isError || !overview.data?.success) return <main className="p-6 text-sm text-destructive">Platform metrics are unavailable. Please try again.</main>;

  const { metrics } = overview.data;
  return (
    <main className="mx-auto max-w-6xl p-6 sm:p-10">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-1 h-7 w-7 text-primary" />
        <div><p className="text-sm text-muted-foreground">Protected platform administration</p><h1 className="text-3xl font-semibold">Admin Dashboard</h1></div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Paid-tier accounts marked active" value={metrics.activePaidTierAccounts} icon={UsersRound} />
        <Metric label="Completed payments" value={metrics.completedPayments} icon={WalletCards} />
        <Metric label="Pending payments" value={metrics.pendingPayments} icon={BarChart3} />
        <Metric label="Failed payments" value={metrics.failedPayments} icon={BarChart3} />
      </div>
      <section className="mt-8 border border-border/60 bg-card/40 p-6">
        <h2 className="font-semibold">Subscription distribution</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(metrics.subscriptionDistribution).map(([tier, count]) => <div key={tier} className="flex items-center justify-between border-b border-border/50 py-2 text-sm"><span className="capitalize text-muted-foreground">{tier}</span><span className="font-medium">{count}</span></div>)}
        </div>
      </section>
      <section className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-border/60 bg-card/40 p-6">
        <div className="flex items-start gap-3"><ServerCog className="mt-0.5 h-5 w-5 text-cyan-300" /><div><h2 className="font-semibold text-foreground">External service settings</h2><p className="mt-1 text-sm text-muted-foreground">The application owner can review safe provider configuration status and launch gates without exposing credentials.</p></div></div>
        {user?.navigationAccess?.owner && <Link href="/admin/external-services" className="inline-flex items-center border border-cyan-300/30 bg-cyan-300/10 px-4 py-2.5 text-sm font-semibold text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">Open owner controls</Link>}
      </section>
    </main>
  );
}
