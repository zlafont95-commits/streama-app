import { desc, eq, and } from 'drizzle-orm';
import { getDb } from '../db';
import {
  watchParties,
  streamingGroups,
  videoCallRooms,
  activeUsers,
} from '../../drizzle/schema';

export type LiveRoomKind = 'watch_party' | 'streaming_group' | 'video_room';

export type LiveRoomItem = {
  id: string;
  rawId: number;
  kind: LiveRoomKind;
  title: string;
  subtitle: string;
  thumbnail: string | null;
  isPlaying: boolean;
  href: string;
  updatedAt: string;
};

export type LivePulseSnapshot = {
  onlineUsersCount: number;
  liveRoomsCount: number;
  rooms: LiveRoomItem[];
  serverTimestamp: string;
};

export async function getLiveNowSnapshot(limit = 12): Promise<LivePulseSnapshot> {
  const db = await getDb();
  if (!db) {
    return {
      onlineUsersCount: 0,
      liveRoomsCount: 0,
      rooms: [],
      serverTimestamp: new Date().toISOString(),
    };
  }

  const [publicParties, publicGroups, activeCalls, onlineRows] = await Promise.all([
    db
      .select()
      .from(watchParties)
      .where(eq(watchParties.isPublic, true))
      .orderBy(desc(watchParties.updatedAt))
      .limit(limit),
    db
      .select()
      .from(streamingGroups)
      .where(eq(streamingGroups.isPublic, true))
      .orderBy(desc(streamingGroups.updatedAt))
      .limit(limit),
    db
      .select()
      .from(videoCallRooms)
      .where(eq(videoCallRooms.status, 'active'))
      .orderBy(desc(videoCallRooms.createdAt))
      .limit(limit),
    db
      .select({ id: activeUsers.id })
      .from(activeUsers)
      .where(eq(activeUsers.status, 'online')),
  ]);

  const rooms: LiveRoomItem[] = [
    ...publicParties.map((party) => ({
      id: `wp-${party.id}`,
      rawId: party.id,
      kind: 'watch_party' as const,
      title: party.title,
      subtitle: party.contentTitle
        ? `Watch Party • ${party.contentTitle}`
        : 'Live Watch Party',
      thumbnail: party.contentThumbnail ?? null,
      isPlaying: Boolean(party.isPlaying),
      href: `/watch-party?partyId=${party.id}`,
      updatedAt: party.updatedAt.toISOString(),
    })),
    ...publicGroups.map((group) => ({
      id: `sg-${group.id}`,
      rawId: group.id,
      kind: 'streaming_group' as const,
      title: group.name,
      subtitle: group.description || 'Live Listening Group',
      thumbnail: null,
      isPlaying: Boolean(group.isPlaying),
      href: `/streaming-groups?groupId=${group.id}`,
      updatedAt: group.updatedAt.toISOString(),
    })),
    ...activeCalls.map((call) => ({
      id: `vc-${call.id}`,
      rawId: call.id,
      kind: 'video_room' as const,
      title: call.title,
      subtitle: `Live Video Room • ${call.roomName}`,
      thumbnail: null,
      isPlaying: true,
      href: `/video-chat?room=${encodeURIComponent(call.roomName)}`,
      updatedAt: (call.startedAt ?? call.createdAt).toISOString(),
    })),
  ]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, limit);

  return {
    onlineUsersCount: onlineRows.length,
    liveRoomsCount: rooms.length,
    rooms,
    serverTimestamp: new Date().toISOString(),
  };
}
