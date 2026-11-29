/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { trpc } from '@/lib/trpc';
import { AlertCircle, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { formatDate } from 'date-fns';
import { useCallback } from 'react';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { useRealtimeSubscription } from '@/hooks/useRealtimeSubscription';

const isCompleted = (status: string) => status === 'completed' || status === 'succeeded';
const asCurrency = (amount: number | string, currency: string) => new Intl.NumberFormat(undefined, { style: 'currency', currency: currency.toUpperCase() }).format(Number(amount) / 100);

type PersistedPayment = {
  id: number | string;
  amount: number | string;
  currency: string;
  status: string;
  paymentMethod: string | null;
  subscriptionTier: string | null;
  createdAt: Date | string;
};

function statusIcon(status: string) {
  if (isCompleted(status)) return <CheckCircle2 className="h-5 w-5 text-green-400" />;
  if (status === 'failed') return <AlertCircle className="h-5 w-5 text-red-400" />;
  return <Clock className="h-5 w-5 text-yellow-400" />;
}

export default function PaymentHistory() {
  const utils = trpc.useUtils();
  const refreshPaymentHistory = useCallback((update: unknown) => {
    if (!update || typeof update !== 'object' || !('type' in update) || update.type !== 'payment') return;
    void utils.realtimeContent.getPaymentHistory.invalidate();
  }, [utils]);
  useRealtimeSubscription({ channels: [], onUpdate: refreshPaymentHistory });
  const history = trpc.realtimeContent.getPaymentHistory.useQuery();
  const payments = (history.data?.data ?? []) as PersistedPayment[];
  const confirmedPayments = payments.filter(payment => isCompleted(payment.status));
  const confirmedTotal = confirmedPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);

  if (history.error) return <main className="w-full"><h1 className="mb-2 text-4xl font-bold text-white">Payment history</h1><p className="text-red-400">Your persisted payment history could not be loaded. Please retry shortly.</p></main>;

  return <main className="w-full"><header className="mb-8"><h1 className="mb-2 text-4xl font-bold text-white">Payment history</h1><p className="text-white/60">{history.isLoading ? 'Loading recorded transactions…' : `${payments.length} recorded transaction${payments.length === 1 ? '' : 's'}`}</p></header>{history.isLoading ? <LoadingSkeleton count={8} type="grid" height="160px" /> : payments.length === 0 ? <section className="rounded-lg border border-white/10 bg-white/[0.03] py-12 text-center"><p className="text-lg text-white/70">No recorded payments yet</p><p className="mt-2 text-sm text-white/40">Provider-confirmed transactions will appear here after they are persisted.</p></section> : <><section className="mb-8 grid gap-4 md:grid-cols-3"><div className="rounded-lg border border-white/10 bg-white/5 p-6"><p className="text-sm text-white/60">Confirmed payments</p><p className="mt-2 text-3xl font-bold text-green-400">{confirmedPayments.length}</p></div><div className="rounded-lg border border-white/10 bg-white/5 p-6"><p className="text-sm text-white/60">Confirmed amount</p><p className="mt-2 text-3xl font-bold text-white">{asCurrency(confirmedTotal, payments[0]?.currency ?? 'USD')}</p></div><div className="rounded-lg border border-white/10 bg-white/5 p-6"><p className="text-sm text-white/60">Pending records</p><p className="mt-2 text-3xl font-bold text-yellow-400">{payments.filter(payment => payment.status === 'pending').length}</p></div></section><section className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.03]"><table className="w-full"><thead className="border-b border-white/10 bg-white/[0.05]"><tr><th className="px-4 py-3 text-left text-sm text-white/80">Date</th><th className="px-4 py-3 text-left text-sm text-white/80">Recorded payment</th><th className="px-4 py-3 text-left text-sm text-white/80">Amount</th><th className="px-4 py-3 text-left text-sm text-white/80">Status</th></tr></thead><tbody>{payments.map(payment => <tr key={payment.id} className="border-b border-white/5 last:border-0"><td className="px-4 py-4 text-sm text-white">{formatDate(new Date(payment.createdAt), 'MMM dd, yyyy')}</td><td className="px-4 py-4"><p className="font-semibold text-white">{payment.subscriptionTier ? `${payment.subscriptionTier} subscription` : 'Payment record'}</p><p className="mt-1 text-xs text-white/50">{payment.paymentMethod || 'Provider method recorded'}</p></td><td className="px-4 py-4 font-semibold text-white">{asCurrency(payment.amount, payment.currency)}</td><td className="px-4 py-4"><span className="flex items-center gap-2 text-sm text-white">{statusIcon(payment.status)}{payment.status}</span></td></tr>)}</tbody></table></section><p className="mt-4 text-xs leading-5 text-white/45">Receipts and payment details are available only through the payment provider until Streama has a verified receipt-delivery integration.</p></>}</main>;
}
