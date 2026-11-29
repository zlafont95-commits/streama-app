/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { trpc } from '@/lib/trpc';
import { AlertCircle, CheckCircle2, Heart, Loader2, MessageCircle, Music, Trophy, UserPlus, X, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useCallback, useState } from 'react';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { useRealtimeSubscription } from '@/hooks/useRealtimeSubscription';

function getNotificationIcon(type: string) {
  switch (type) {
    case 'like': return <Heart className="h-5 w-5 text-red-400" />;
    case 'comment': return <MessageCircle className="h-5 w-5 text-blue-400" />;
    case 'follow': return <UserPlus className="h-5 w-5 text-green-400" />;
    case 'release': return <Music className="h-5 w-5 text-purple-400" />;
    case 'achievement': return <Trophy className="h-5 w-5 text-yellow-400" />;
    case 'points': return <Zap className="h-5 w-5 text-yellow-500" />;
    default: return <MessageCircle className="h-5 w-5 text-white/60" />;
  }
}

export default function Notifications() {
  const utils = trpc.useUtils();
  const notificationsQuery = trpc.notifications.getAll.useQuery({ limit: 50, offset: 0, unreadOnly: false });
  const markAsRead = trpc.notifications.markAsRead.useMutation({ onSuccess: () => void utils.notifications.getAll.invalidate() });
  const remove = trpc.notifications.delete.useMutation({ onSuccess: () => void utils.notifications.getAll.invalidate() });
  const markAllAsRead = trpc.notifications.markAllAsRead.useMutation({ onSuccess: () => void utils.notifications.getAll.invalidate() });
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const refreshNotifications = useCallback((update: unknown) => {
    if (typeof update === 'object' && update !== null && 'type' in update && update.type === 'notification') {
      void Promise.all([utils.notifications.getAll.invalidate(), utils.notifications.getUnreadCount.invalidate()]);
    }
  }, [utils.notifications]);
  const liveNotifications = useRealtimeSubscription({ channels: [], onUpdate: refreshNotifications });
  const notifications = notificationsQuery.data ?? [];
  const unreadCount = notifications.filter(notification => !notification.isRead).length;
  const visibleNotifications = notifications.filter(notification => filter === 'all' || (filter === 'unread' ? !notification.isRead : notification.isRead));

  if (notificationsQuery.error) return <main className="w-full"><h1 className="mb-2 text-4xl font-bold text-white">Notifications</h1><p className="text-red-400">Your persisted notifications could not be loaded. Please retry shortly.</p></main>;

  return <main className="w-full"><header className="mb-8 flex flex-wrap items-center justify-between gap-4"><div><h1 className="mb-2 text-4xl font-bold text-white">Notifications</h1><p className="text-white/60">{notificationsQuery.isLoading ? 'Loading notifications…' : `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`}</p><p className="mt-1 text-xs font-semibold text-white/40">{liveNotifications.isConnected ? 'Live account notifications connected' : 'Live account notifications reconnecting'}</p></div>{notificationsQuery.isLoading ? <Loader2 className="h-6 w-6 animate-spin text-white/60" /> : notifications.length ? <button type="button" onClick={() => markAllAsRead.mutate()} disabled={markAllAsRead.isPending} className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 disabled:opacity-50">Mark all as read</button> : null}</header>{notificationsQuery.isLoading ? <LoadingSkeleton count={12} type="grid" height="200px" /> : notifications.length === 0 ? <section className="py-12 text-center"><CheckCircle2 className="mx-auto h-9 w-9 text-emerald-300" /><p className="mt-3 text-lg text-white/70">No persisted notifications yet</p><p className="mt-2 text-sm text-white/40">New account notifications will appear here when recorded.</p></section> : <><div className="mb-5 flex flex-wrap gap-2" aria-label="Filter persisted notifications">{(['all', 'unread', 'read'] as const).map(option => <button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)} className={`rounded-full px-3 py-1.5 text-sm font-semibold capitalize ${filter === option ? 'bg-violet-200 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'}`}>{option}</button>)}</div>{visibleNotifications.length === 0 ? <section className="py-12 text-center"><CheckCircle2 className="mx-auto h-9 w-9 text-emerald-300" /><p className="mt-3 text-lg text-white/70">No {filter} persisted notifications</p><p className="mt-2 text-sm text-white/40">Change the filter to view other notifications already recorded for this account.</p></section> : <section className="space-y-3">{visibleNotifications.map(notification => <article key={notification.id} className={`rounded-lg border p-4 ${notification.isRead ? 'border-white/10 bg-white/[0.03]' : 'border-violet-300/30 bg-violet-300/[0.06]'}`}><div className="flex items-start gap-4"><div className="mt-1 shrink-0">{getNotificationIcon(notification.type)}</div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-white">{notification.title}</p><p className="mt-1 text-sm text-white/80">{notification.message}</p><p className="mt-2 text-xs text-white/50">{formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}</p></div><div className="flex shrink-0 gap-2">{!notification.isRead ? <button type="button" onClick={() => markAsRead.mutate({ notificationId: notification.id })} disabled={markAsRead.isPending} className="rounded p-1.5 text-xs text-violet-100 hover:bg-white/10 disabled:opacity-50">Read</button> : null}<button type="button" onClick={() => remove.mutate({ notificationId: notification.id })} disabled={remove.isPending} aria-label={`Delete ${notification.title}`} className="rounded p-1.5 text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-50"><X className="h-4 w-4" /></button></div></div></div></div></article>)}</section>}</>}</main>;
}
