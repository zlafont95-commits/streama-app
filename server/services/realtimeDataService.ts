import { fetchPublicJamendoTracks, fetchPublicArchiveVideos } from "./publicCatalogService";
/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * Real-Time Data Service
 * Provides live data fetchers for all content types from database
 * Integrates with database and WebSocket for real-time updates
 */

import {
  getTracksFromDb,
  getVideosFromDb,
  getPodcastsFromDb,
  getPlaylistsFromDb,
  getTrendingContentFromDb,
  getUserLikedSongsFromDb,
  getUserPlaylistsFromDb,
  getListeningHistoryFromDb,
  getUserActivityFromDb,
  getLeaderboardFromDb,
  searchContentFromDb,
} from '../db/contentQueries';
import { getPaymentHistory, getUserNotifications } from './realtimeDataProvider';

/**
 * Real-time track data fetcher
 */
export const generateLiveTrackData = async () => { const [db, pub] = await Promise.all([getTracksFromDb(20).catch(() => []), fetchPublicJamendoTracks("synthwave", 20)]); return [...db, ...pub]; };

/**
 * Real-time video data fetcher
 */
export const generateLiveVideoData = async () => { const [db, pub] = await Promise.all([getVideosFromDb(20).catch(() => []), fetchPublicArchiveVideos("space", 12)]); return [...db, ...pub]; };

/**
 * Real-time podcast data fetcher
 */
export const generateLivePodcastData = async () => await getPodcastsFromDb(20);

/**
 * Real-time playlist data fetcher
 */
export const generateLivePlaylistData = async () => await getPlaylistsFromDb(20);

/**
 * Real-time trending content fetcher
 */
export const generateLiveTrendingData = async () => {
  try {
    const trending = await getTrendingContentFromDb(20);
    return trending;
  } catch (error) {
    console.error('Error fetching live trending data:', error);
    return [];
  }
};

/**
 * User liked songs fetcher
 */
export const generateLiveUserLikedSongs = async (userId: number) => {
  try {
    const likedSongs = await getUserLikedSongsFromDb(userId, 50);
    return likedSongs.length > 0 ? likedSongs : [];
  } catch (error) {
    console.error('Error fetching user liked songs:', error);
    return [];
  }
};

/**
 * User playlists fetcher
 */
export const generateLiveUserPlaylists = async (userId: number) => {
  try {
    const playlists = await getUserPlaylistsFromDb(userId, 20);
    return playlists.length > 0 ? playlists : [];
  } catch (error) {
    console.error('Error fetching user playlists:', error);
    return [];
  }
};

/**
 * Listening history fetcher
 */
export const generateLiveListeningHistory = async (userId: number) => {
  try {
    const history = await getListeningHistoryFromDb(userId, 50);
    return history.length > 0 ? history : [];
  } catch (error) {
    console.error('Error fetching listening history:', error);
    return [];
  }
};

/**
 * User activity fetcher
 */
export const generateLiveActivityData = async (userId: number) => await getUserActivityFromDb(userId, 30);

/**
 * Leaderboard data fetcher
 */
export const generateLiveLeaderboardData = async () => {
  try {
    const leaderboard = await getLeaderboardFromDb(100);
    return leaderboard;
  } catch (error) {
    console.error('Error fetching leaderboard data:', error);
    return [];
  }
};

/**
 * Search content fetcher
 */
export const generateLiveSearchData = async (query: string) => {
  try {
    const [dbRes, tracks, videos] = await Promise.all([searchContentFromDb(query, 20).catch(() => []), fetchPublicJamendoTracks(query, 12), fetchPublicArchiveVideos(query, 8)]); const results = [...dbRes, ...tracks, ...videos];
    return results.length > 0 ? results : [];
  } catch (error) {
    console.error('Error searching content:', error);
    return [];
  }
};

/**
 * Account-scoped notification fetcher.
 */
export const generateLiveNotificationData = async (userId: number) => {
  return getUserNotifications(userId);
};

/**
 * Account-scoped payment-history fetcher.
 */
export const generateLivePaymentData = async (userId: number) => getPaymentHistory(userId);
