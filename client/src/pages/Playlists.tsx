/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * This software, its visual design, and its playlist workflows are proprietary to
 * Zachary Lafontaine. Unauthorized copying, modification, distribution, or commercial
 * use is prohibited without explicit written permission and a signed license agreement.
 * For licensing inquiries, contact: zlafont95@gmail.com.
 */

import { useCallback, useState } from 'react';
import { ListMusic, Pencil, Plus, Radio, Trash2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useRealtimeSubscription } from '@/hooks/useRealtimeSubscription';

type PlaylistRecord = {
  id: number | string;
  name: string;
  description: string | null;
  songs: unknown[] | null;
  isPublic: boolean;
  createdAt: Date | string;
};

export default function Playlists() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [editingPlaylist, setEditingPlaylist] = useState<PlaylistRecord | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editIsPublic, setEditIsPublic] = useState(true);
  const [editSongs, setEditSongs] = useState<unknown[]>([]);
  const utils = trpc.useUtils();
  const playlistsQuery = trpc.playlist.getAll.useQuery();
  const refreshPlaylists = useCallback(() => void utils.playlist.getAll.invalidate(), [utils.playlist]);
  const onRealtimePlaylistUpdate = useCallback((update: unknown) => {
    if (typeof update === 'object' && update !== null && 'type' in update && update.type === 'playlist') refreshPlaylists();
  }, [refreshPlaylists]);
  const livePlaylistUpdates = useRealtimeSubscription({ channels: [], onUpdate: onRealtimePlaylistUpdate });
  const createPlaylist = trpc.playlist.create.useMutation({
    onSuccess: () => {
      setOpen(false);
      setName('');
      setDescription('');
      setIsPublic(true);
      void utils.playlist.getAll.invalidate();
    },
  });
  const updatePlaylist = trpc.playlist.update.useMutation({
    onSuccess: () => {
      setEditingPlaylist(null);
      void utils.playlist.getAll.invalidate();
    },
  });
  const deletePlaylist = trpc.playlist.delete.useMutation({ onSuccess: () => void utils.playlist.getAll.invalidate() });
  const playlists = (playlistsQuery.data ?? []) as PlaylistRecord[];

  const submit = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    createPlaylist.mutate({ name: trimmedName, description: description.trim(), isPublic });
  };
  const beginEdit = (playlist: PlaylistRecord) => {
    setEditingPlaylist(playlist);
    setEditName(playlist.name);
    setEditDescription(playlist.description ?? '');
    setEditIsPublic(playlist.isPublic);
    setEditSongs(Array.isArray(playlist.songs) ? playlist.songs : []);
  };
  const saveEdit = () => {
    if (!editingPlaylist || !editName.trim()) return;
    updatePlaylist.mutate({ id: Number(editingPlaylist.id), name: editName.trim(), description: editDescription.trim(), isPublic: editIsPublic, songs: editSongs });
  };
  const labelForSavedItem = (item: unknown, index: number) => {
    if (item && typeof item === 'object') {
      const record = item as { title?: unknown; name?: unknown; id?: unknown };
      if (typeof record.title === 'string' && record.title.trim()) return record.title;
      if (typeof record.name === 'string' && record.name.trim()) return record.name;
      if (typeof record.id === 'string' || typeof record.id === 'number') return `Saved item ${String(record.id)}`;
    }
    return `Saved item ${index + 1} (metadata unavailable)`;
  };
  const moveSavedItem = (sourceIndex: number, targetIndex: number) => {
    if (sourceIndex === targetIndex || sourceIndex < 0 || targetIndex < 0) return;
    setEditSongs(current => {
      if (!current[sourceIndex] || !current[targetIndex]) return current;
      const reordered = [...current];
      const [moved] = reordered.splice(sourceIndex, 1);
      reordered.splice(targetIndex, 0, moved);
      return reordered;
    });
  };
  const removePlaylist = (playlist: PlaylistRecord) => {
    if (!window.confirm(`Delete “${playlist.name}”? This does not remove the media itself.`)) return;
    deletePlaylist.mutate({ id: Number(playlist.id) });
  };

  if (playlistsQuery.error) {
    return <main className="streama-page-shell mx-auto max-w-3xl px-5 py-12 text-slate-100"><section className="glass-control-panel rounded-3xl border border-rose-300/20 p-7"><h1 className="text-3xl font-black">Playlists are unavailable</h1><p className="mt-3 text-slate-300">Your account-owned playlists could not be loaded. Please retry shortly.</p></section></main>;
  }

  return <main className="streama-page-shell mx-auto w-full max-w-6xl px-4 py-5 text-slate-100 sm:px-6 lg:py-8">
    <header className="glass-hero-panel relative overflow-hidden rounded-3xl border border-amber-300/15 px-5 py-7 sm:px-7 sm:py-9">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-300/10 blur-3xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-5">
        <div className="max-w-3xl">
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-amber-200"><ListMusic className="h-4 w-4" /> Account playlists</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your playlists</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">This page lists playlist records owned by your authenticated account. Playback, public discovery, likes, and contextual actions remain available only where a verified content or authorization flow supports them.</p>
          <p className="glass-status-chip mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-amber-100"><Radio className="h-3.5 w-3.5" />{livePlaylistUpdates.isConnected ? 'Live private playlist updates connected' : 'Live private playlist updates reconnecting'}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gap-2 rounded-xl bg-gradient-to-r from-amber-200 to-yellow-300 text-slate-950 shadow-[0_12px_28px_rgba(253,224,71,0.18)] hover:from-amber-100 hover:to-yellow-200"><Plus className="h-4 w-4" /> New playlist</Button></DialogTrigger>
          <DialogContent><DialogHeader><DialogTitle>Create playlist</DialogTitle></DialogHeader><div className="space-y-4"><label className="block text-sm font-medium">Name<Input value={name} onChange={event => setName(event.target.value)} maxLength={255} className="mt-2" /></label><label className="block text-sm font-medium">Description<Textarea value={description} onChange={event => setDescription(event.target.value)} maxLength={1000} className="mt-2" /></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isPublic} onChange={event => setIsPublic(event.target.checked)} />Public playlist</label><Button type="button" onClick={submit} disabled={!name.trim() || createPlaylist.isPending} className="w-full">{createPlaylist.isPending ? 'Creating…' : 'Create playlist'}</Button></div></DialogContent>
        </Dialog>
      </div>
    </header>
    {playlistsQuery.isLoading ? <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><div className="h-44 animate-pulse rounded-3xl bg-white/[0.06]" /><div className="h-44 animate-pulse rounded-3xl bg-white/[0.06]" /><div className="h-44 animate-pulse rounded-3xl bg-white/[0.06]" /></div> : playlists.length ? <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{playlists.map(playlist => <article key={playlist.id} className="glass-content-card group rounded-3xl border border-white/10 p-5"><div className="flex items-start justify-between gap-3"><div className="rounded-2xl border border-amber-200/10 bg-amber-200/[0.08] p-2.5"><ListMusic className="h-5 w-5 text-amber-200" /></div><div className="flex gap-1"><Button type="button" variant="ghost" size="icon" aria-label={`Edit ${playlist.name}`} onClick={() => beginEdit(playlist)}><Pencil className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" aria-label={`Delete ${playlist.name}`} disabled={deletePlaylist.isPending} onClick={() => removePlaylist(playlist)}><Trash2 className="h-4 w-4" /></Button></div></div><h2 className="mt-5 text-xl font-black">{playlist.name}</h2><p className="mt-2 min-h-10 text-sm leading-5 text-slate-400">{playlist.description || 'No description provided.'}</p><dl className="mt-5 flex gap-4 text-xs text-slate-500"><div><dt className="sr-only">Tracks</dt><dd>{Array.isArray(playlist.songs) ? playlist.songs.length : 0} saved items</dd></div><div><dt className="sr-only">Visibility</dt><dd>{playlist.isPublic ? 'Public' : 'Private'}</dd></div></dl></article>)}</section> : <section className="glass-control-panel mt-8 rounded-3xl border border-dashed border-white/15 px-6 py-14 text-center"><ListMusic className="mx-auto h-10 w-10 text-amber-200/65" /><h2 className="mt-4 text-xl font-bold">No playlists yet</h2><p className="mt-2 text-sm text-slate-400">Create an account-owned playlist to organize media you are authorized to save.</p></section>}
    <Dialog open={Boolean(editingPlaylist)} onOpenChange={nextOpen => { if (!nextOpen) setEditingPlaylist(null); }}><DialogContent><DialogHeader><DialogTitle>Edit playlist</DialogTitle></DialogHeader><div className="space-y-4"><label className="block text-sm font-medium">Name<Input value={editName} onChange={event => setEditName(event.target.value)} maxLength={255} className="mt-2" /></label><label className="block text-sm font-medium">Description<Textarea value={editDescription} onChange={event => setEditDescription(event.target.value)} maxLength={1000} className="mt-2" /></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editIsPublic} onChange={event => setEditIsPublic(event.target.checked)} />Public playlist</label>{editSongs.length > 0 && <div><p className="text-sm font-medium">Saved item order</p><p className="mt-1 text-xs text-slate-500">Drag an item onto another item to persist its order when you save.</p><ul className="mt-2 space-y-2" aria-label="Reorder saved playlist items">{editSongs.map((song, index) => <li key={`${String((song as { id?: string | number } | null)?.id ?? 'saved-item')}-${index}`} draggable onDragStart={event => event.dataTransfer.setData('text/plain', String(index))} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); moveSavedItem(Number(event.dataTransfer.getData('text/plain')), index); }} className="cursor-grab rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm active:cursor-grabbing">{labelForSavedItem(song, index)}</li>)}</ul></div>}<Button type="button" onClick={saveEdit} disabled={!editName.trim() || updatePlaylist.isPending} className="w-full">{updatePlaylist.isPending ? 'Saving…' : 'Save changes'}</Button></div></DialogContent></Dialog>
  </main>;
}
