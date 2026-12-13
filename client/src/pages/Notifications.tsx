/* Copyright © 2026 Zachary Lafontaine. All rights reserved. Proprietary Streama source. Licensing inquiries: zlafont95@gmail.com */
import { trpc } from '@/lib/trpc';
import { AlertCircle, CheckCircle2, Heart, Loader2, MessageCircle, Music, Trophy, UserPlus, X, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { useRealtimeSubscription } from '@/hooks/useRealtimeSubscription';
import { useLocation } from 'wouter';

type ReadState = 'all' | 'unread' | 'read';
type SortOrder = 'newest' | 'oldest';
type NotificationType = 'all' | 'group_invite' | 'friend_request' | 'message' | 'points_earned' | 'tier_upgrade' | 'subscription_expiring' | 'referral_bonus' | 'achievement_unlocked' | 'podcast_new_episode' | 'payment_received' | 'system_alert';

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
function getNotificationActionUrl(actionUrl: string | null | undefined, notificationId: number) {
  if (actionUrl && actionUrl.startsWith('/') && !actionUrl.startsWith('//')) return actionUrl;
  return `/notifications?notificationId=${encodeURIComponent(String(notificationId))}`;
}

const typeOptions: Array<{ value: NotificationType; label: string }> = [
  { value: 'all', label: 'All types' }, { value: 'message', label: 'Messages' }, { value: 'friend_request', label: 'Friend requests' }, { value: 'group_invite', label: 'Group invites' }, { value: 'referral_bonus', label: 'Referral bonuses' }, { value: 'podcast_new_episode', label: 'Podcast episodes' }, { value: 'system_alert', label: 'System alerts' }, { value: 'payment_received', label: 'Payments' }, { value: 'points_earned', label: 'Points' }, { value: 'tier_upgrade', label: 'Tier upgrades' }, { value: 'subscription_expiring', label: 'Subscription reminders' }, { value: 'achievement_unlocked', label: 'Achievements' },
];

export default function Notifications() {
  const utils = trpc.useUtils();
  const [, navigate] = useLocation();
  const [readState, setReadState] = useState<ReadState>('all');
  const [type, setType] = useState<NotificationType>('all');
  const [sort, setSort] = useState<SortOrder>('newest');
  const queryInput = useMemo(() => ({ limit: 50, offset: 0, unreadOnly: false, readState, type: type === 'all' ? undefined : type, sort }), [readState, sort, type]);
  const notificationsQuery = trpc.notifications.getAll.useQuery(queryInput);
  const notificationFeedQuery = trpc.notifications.getAll.useQuery({ limit: 50, offset: 0, unreadOnly: false, readState: 'all', sort: 'newest' });
  const unreadCountQuery = trpc.notifications.getUnreadCount.useQuery();
  const refresh = useCallback(() => void Promise.all([utils.notifications.getAll.invalidate(), utils.notifications.getUnreadCount.invalidate()]), [utils.notifications]);
  const markAsRead = trpc.notifications.markAsRead.useMutation({ onSuccess: refresh });
  const remove = trpc.notifications.delete.useMutation({ onSuccess: refresh });
  const markAllAsRead = trpc.notifications.markAllAsRead.useMutation({ onSuccess: refresh });
  const refreshNotifications = useCallback((update: unknown) => { if (typeof update === 'object' && update !== null && 'type' in update && update.type === 'notification') refresh(); }, [refresh]);
  const liveNotifications = useRealtimeSubscription({ channels: [], onUpdate: refreshNotifications });
  const notifications = notificationsQuery.data ?? [];
  const unreadCount = unreadCountQuery.data ?? 0;
  const seenNotificationIds = useRef<Set<number> | null>(null);
  const [hasLiveAlert, setHasLiveAlert] = useState(false);

  useEffect(() => {
    const persistedNotifications = notificationFeedQuery.data;
    if (!persistedNotifications) return;
    const currentIds = new Set(persistedNotifications.map(notification => notification.id));
    if (seenNotificationIds.current === null) {
      seenNotificationIds.current = currentIds;
      return;
    }
    const newNotifications = persistedNotifications.filter(notification => !seenNotificationIds.current?.has(notification.id));
    seenNotificationIds.current = currentIds;
    if (newNotifications.length === 0) return;
    setHasLiveAlert(true);
    const clearAlert = window.setTimeout(() => setHasLiveAlert(false), 3200);
    for (const notification of newNotifications) {
      toast(notification.title, {
        description: notification.message,
        duration: 5000,
        action: { label: 'Open', onClick: () => navigate(getNotificationActionUrl(notification.actionUrl, notification.id)) },
      });
    }
    return () => window.clearTimeout(clearAlert);
  }, [notificationFeedQuery.data]);
  if (notificationsQuery.error) return <main className="w-full"><h1 className="mb-2 text-4xl font-bold text-white">Notifications</h1><p className="text-red-400"><AlertCircle className="mr-2 inline h-4 w-4" />Your persisted notifications could not be loaded. Please retry shortly.</p></main>;
  return <main className="w-full"><header className="mb-8 flex flex-wrap items-center justify-between gap-4"><div><h1 className="mb-2 text-4xl font-bold text-white">Notifications</h1><p className="text-white/60">{notificationsQuery.isLoading ? 'Loading notifications…' : `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`}</p><p className="mt-1 text-xs font-semibold text-white/40">{liveNotifications.isConnected ? 'Live account notifications connected' : 'Live account notifications reconnecting'}{hasLiveAlert ? <span role="status" aria-live="polite" className="ml-2 inline-flex animate-pulse items-center text-violet-200">• New notification</span> : null}</p></div>{notificationsQuery.isLoading ? <Loader2 className="h-6 w-6 animate-spin text-white/60" /> : notifications.length ? <button type="button" onClick={() => markAllAsRead.mutate()} disabled={markAllAsRead.isPending} className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 disabled:opacity-50">Mark all as read</button> : null}</header>{notificationsQuery.isLoading ? <LoadingSkeleton count={12} type="grid" height="200px" /> : <><div className="mb-5 flex flex-wrap items-end gap-3" aria-label="Filter and sort persisted notifications"><div className="flex flex-wrap gap-2" aria-label="Notification read status">{(['all', 'unread', 'read'] as const).map(option => <button key={option} type="button" aria-pressed={readState === option} onClick={() => setReadState(option)} className={`rounded-full px-3 py-1.5 text-sm font-semibold capitalize ${readState === option ? 'bg-violet-200 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'}`}>{option}</button>)}</div><label className="flex items-center gap-2 text-sm text-white/70">Type<select aria-label="Filter notifications by type" value={type} onChange={event => setType(event.target.value as NotificationType)} className="rounded-lg border border-white/15 bg-slate-950/70 px-3 py-2 text-sm text-white">{typeOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label><label className="flex items-center gap-2 text-sm text-white/70">Sort<select aria-label="Sort notifications" value={sort} onChange={event => setSort(event.target.value as SortOrder)} className="rounded-lg border border-white/15 bg-slate-950/70 px-3 py-2 text-sm text-white"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label></div>{notifications.length === 0 ? <section className="py-12 text-center"><CheckCircle2 className="mx-auto h-9 w-9 text-emerald-300" /><p className="mt-3 text-lg text-white/70">No matching persisted notifications</p><p className="mt-2 text-sm text-white/40">Try a different status or type filter for this account.</p></section> : <section className="space-y-3">{notifications.map(notification => <article key={notification.id} className={`rounded-lg border p-4 ${notification.isRead ? 'border-white/10 bg-white/[0.03]' : 'border-violet-300/30 bg-violet-300/[0.06]'}`}><div className="flex items-start gap-4"><div className="mt-1 shrink-0">{getNotificationIcon(notification.type)}</div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-white">{notification.title}</p><p className="mt-1 text-sm text-white/80">{notification.message}</p><p className="mt-2 text-xs text-white/50">{formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}</p></div><div className="flex shrink-0 gap-2">{!notification.isRead ? <button type="button" onClick={() => markAsRead.mutate({ notificationId: notification.id })} disabled={markAsRead.isPending} className="rounded p-1.5 text-xs text-violet-100 hover:bg-white/10 disabled:opacity-50">Read</button> : null}<button type="button" onClick={() => remove.mutate({ notificationId: notification.id })} disabled={remove.isPending} aria-label={`Delete ${notification.title}`} className="rounded p-1.5 text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-50"><X className="h-4 w-4" /></button></div></div></div></div></article>)}</section>}</>}</main>;
}
