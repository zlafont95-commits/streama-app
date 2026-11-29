# MusicStream Code Documentation

Complete guide for documenting code, writing comments, and maintaining code clarity across the MusicStream project.

---

## Table of Contents

1. [Documentation Standards](#documentation-standards)
2. [File Headers](#file-headers)
3. [Function Documentation](#function-documentation)
4. [Component Documentation](#component-documentation)
5. [Type Documentation](#type-documentation)
6. [API Documentation](#api-documentation)
7. [Comment Guidelines](#comment-guidelines)
8. [Examples](#examples)

---

## Documentation Standards

### Principles

1. **Self-Documenting Code**: Write clear code that explains itself
2. **Meaningful Names**: Use descriptive variable and function names
3. **Type Safety**: Use TypeScript for compile-time documentation
4. **JSDoc Comments**: Document public APIs with JSDoc
5. **Examples**: Include usage examples for complex features
6. **Keep Updated**: Update docs when code changes

### Format

- Use JSDoc format for all public APIs
- Use single-line comments for inline explanations
- Use block comments for complex logic
- Keep comments concise and clear
- Update comments when code changes

---

## File Headers

### React Component Files

```typescript
/**
 * MusicStream - Music Player Component
 * 
 * A full-featured music player with playback controls, volume adjustment,
 * and progress tracking. Supports both streaming and offline playback modes.
 * 
 * @component
 * @example
 * return (
 *   <MusicPlayer 
 *     song={currentSong} 
 *     onPlayNext={handleNext}
 *     onPlayPrevious={handlePrevious}
 *   />
 * )
 * 
 * @author MusicStream Team
 * @version 1.0.0
 * @since 2024-01-15
 */

import React from 'react';
import { Song } from '@/types';

interface MusicPlayerProps {
  song: Song;
  onPlayNext: () => void;
  onPlayPrevious: () => void;
}

export default function MusicPlayer({ song, onPlayNext, onPlayPrevious }: MusicPlayerProps) {
  // Component implementation
}
```

### API Router Files

```typescript
/**
 * MusicStream - Payments Router
 * 
 * Handles all payment-related operations including:
 * - Creating payment intents for one-time purchases
 * - Managing subscription creation and updates
 * - Processing refunds and cancellations
 * - Handling Stripe webhooks for payment status updates
 * 
 * @module server/routers/payments
 * @requires stripe
 * @requires drizzle-orm
 * 
 * @example
 * // Create a payment intent
 * const intent = await trpc.payments.createPaymentIntent.mutate({
 *   amount: 999,
 *   currency: 'usd',
 *   productType: 'subscription_monthly'
 * })
 * 
 * @author MusicStream Team
 * @version 1.0.0
 */

import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";

export const paymentsRouter = router({
  // Router implementation
});
```

### Utility Files

```typescript
/**
 * MusicStream - Analytics Utilities
 * 
 * Provides helper functions for tracking user events, calculating metrics,
 * and aggregating analytics data. All functions are optimized for performance
 * and include error handling.
 * 
 * @module lib/analytics
 * 
 * @example
 * import { trackEvent, calculateEngagement } from '@/lib/analytics';
 * 
 * trackEvent('song_played', { songId: '123', duration: 180 });
 * const engagement = calculateEngagement(userStats);
 * 
 * @author MusicStream Team
 * @version 1.0.0
 */

// Utility implementation
```

---

## Function Documentation

### Basic Function

```typescript
/**
 * Formats a duration in seconds to a readable time string.
 * 
 * Converts seconds into HH:MM:SS format for display in the UI.
 * Handles edge cases like 0 seconds and very long durations.
 * 
 * @param {number} seconds - The duration in seconds
 * @returns {string} Formatted time string (e.g., "3:45" or "1:23:45")
 * 
 * @example
 * formatDuration(225) // Returns "3:45"
 * formatDuration(3661) // Returns "1:01:01"
 * 
 * @throws {Error} If seconds is negative
 */
export function formatDuration(seconds: number): string {
  if (seconds < 0) {
    throw new Error('Duration cannot be negative');
  }
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
```

### Async Function

```typescript
/**
 * Fetches user's listening history from the database.
 * 
 * Retrieves the user's recently played songs with metadata including
 * play count, last played date, and duration. Results are paginated
 * and sorted by most recent first.
 * 
 * @async
 * @param {string} userId - The user's unique identifier
 * @param {number} [limit=50] - Maximum number of songs to return
 * @param {number} [offset=0] - Number of songs to skip for pagination
 * @returns {Promise<ListeningHistory[]>} Array of recently played songs
 * 
 * @example
 * const history = await getUserListeningHistory('user-123', 10, 0);
 * console.log(history[0].song.title); // "Song Title"
 * 
 * @throws {Error} If userId is invalid or database query fails
 */
export async function getUserListeningHistory(
  userId: string,
  limit: number = 50,
  offset: number = 0
): Promise<ListeningHistory[]> {
  // Implementation
}
```

### Function with Multiple Parameters

```typescript
/**
 * Calculates user engagement score based on multiple factors.
 * 
 * Combines listening time, social interactions, and content creation
 * into a single engagement metric (0-100). Weights are:
 * - Listening time: 40%
 * - Social interactions: 30%
 * - Content creation: 30%
 * 
 * @param {UserStats} stats - User statistics object
 * @param {number} stats.listeningHours - Total hours listened
 * @param {number} stats.friendCount - Number of friends
 * @param {number} stats.playlistCount - Number of playlists created
 * @param {Object} [weights] - Custom weight configuration
 * @param {number} [weights.listening=0.4] - Weight for listening time
 * @param {number} [weights.social=0.3] - Weight for social interactions
 * @param {number} [weights.content=0.3] - Weight for content creation
 * @returns {number} Engagement score (0-100)
 * 
 * @example
 * const score = calculateEngagementScore({
 *   listeningHours: 100,
 *   friendCount: 25,
 *   playlistCount: 10
 * });
 * console.log(score); // 75.5
 * 
 * @see {@link UserStats} for parameter details
 */
export function calculateEngagementScore(
  stats: UserStats,
  weights?: EngagementWeights
): number {
  // Implementation
}
```

---

## Component Documentation

### Simple Component

```typescript
/**
 * SongCard Component
 * 
 * Displays a song in a card format with cover art, title, artist,
 * and action buttons. Used in playlists, search results, and recommendations.
 * 
 * @component
 * @param {SongCardProps} props - Component props
 * @param {Song} props.song - The song to display
 * @param {Function} props.onPlay - Callback when play button is clicked
 * @param {Function} [props.onAdd] - Callback when add to playlist is clicked
 * @param {boolean} [props.isPlaying] - Whether this song is currently playing
 * @returns {React.ReactElement} The rendered song card
 * 
 * @example
 * return (
 *   <SongCard
 *     song={song}
 *     onPlay={() => playSong(song.id)}
 *     onAdd={() => addToPlaylist(song.id)}
 *     isPlaying={currentSong.id === song.id}
 *   />
 * )
 */
interface SongCardProps {
  song: Song;
  onPlay: (songId: string) => void;
  onAdd?: (songId: string) => void;
  isPlaying?: boolean;
}

export function SongCard({ song, onPlay, onAdd, isPlaying }: SongCardProps) {
  // Implementation
}
```

### Complex Component with Hooks

```typescript
/**
 * PlaylistEditor Component
 * 
 * Full-featured playlist editor with drag-and-drop reordering, song search,
 * and collaborative editing. Syncs changes to backend in real-time.
 * 
 * Features:
 * - Drag-and-drop song reordering
 * - Add/remove songs from playlist
 * - Search within playlist
 * - Real-time collaboration
 * - Undo/redo functionality
 * 
 * @component
 * @param {PlaylistEditorProps} props
 * @param {Playlist} props.playlist - The playlist to edit
 * @param {Function} props.onSave - Called when changes are saved
 * @param {Function} [props.onCancel] - Called when editing is cancelled
 * @returns {React.ReactElement} The playlist editor interface
 * 
 * @example
 * return (
 *   <PlaylistEditor
 *     playlist={myPlaylist}
 *     onSave={(updatedPlaylist) => savePlaylist(updatedPlaylist)}
 *     onCancel={() => closeEditor()}
 *   />
 * )
 * 
 * @hooks
 * - usePlaylistEditor: Manages playlist state and operations
 * - useDragDrop: Handles drag-and-drop functionality
 * - useRealtime: Syncs changes with other users
 */
export function PlaylistEditor({ playlist, onSave, onCancel }: PlaylistEditorProps) {
  // Implementation
}
```

---

## Type Documentation

### Interface

```typescript
/**
 * Represents a user in the MusicStream system.
 * 
 * @interface User
 * @property {string} id - Unique user identifier (UUID)
 * @property {string} email - User's email address (unique)
 * @property {string} username - Display name (3-30 characters)
 * @property {string} [avatar] - URL to user's profile picture
 * @property {SubscriptionStatus} subscriptionStatus - Current subscription level
 * @property {number} points - User's reward points balance
 * @property {Date} createdAt - Account creation timestamp
 * @property {Date} [lastLogin] - Last login timestamp
 * 
 * @example
 * const user: User = {
 *   id: 'user-123',
 *   email: 'user@example.com',
 *   username: 'musiclover',
 *   subscriptionStatus: 'premium',
 *   points: 1500,
 *   createdAt: new Date('2024-01-01'),
 *   lastLogin: new Date()
 * }
 */
export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  subscriptionStatus: SubscriptionStatus;
  points: number;
  createdAt: Date;
  lastLogin?: Date;
}
```

### Enum

```typescript
/**
 * Subscription status levels for MusicStream users.
 * 
 * - `free`: Free tier with ads and limited features
 * - `premium_monthly`: Monthly subscription ($9.99/month)
 * - `premium_yearly`: Yearly subscription ($99.99/year)
 * - `trial`: Free trial period (7 days)
 * - `cancelled`: Subscription cancelled but access until end of billing period
 * 
 * @enum {string}
 * 
 * @example
 * if (user.subscriptionStatus === 'premium_monthly') {
 *   // Show premium features
 * }
 */
export enum SubscriptionStatus {
  FREE = 'free',
  PREMIUM_MONTHLY = 'premium_monthly',
  PREMIUM_YEARLY = 'premium_yearly',
  TRIAL = 'trial',
  CANCELLED = 'cancelled'
}
```

---

## API Documentation

### tRPC Procedure

```typescript
/**
 * Get user's personalized music recommendations.
 * 
 * Generates a list of recommended songs based on the user's listening history,
 * favorite artists, and genre preferences. Uses collaborative filtering and
 * content-based recommendation algorithms.
 * 
 * @procedure
 * @access Protected (requires authentication)
 * @method GET
 * 
 * @input
 * @param {number} [limit=20] - Maximum number of recommendations (1-100)
 * @param {string} [genre] - Filter recommendations by genre
 * @param {string} [excludeArtistId] - Artist ID to exclude from results
 * 
 * @returns {Promise<RecommendationResult>}
 * @returns {Song[]} recommendations - Array of recommended songs
 * @returns {number} totalCount - Total recommendations available
 * @returns {string} algorithm - Algorithm used for recommendations
 * 
 * @example
 * // Get 10 pop music recommendations
 * const result = await trpc.music.getRecommendations.query({
 *   limit: 10,
 *   genre: 'pop'
 * });
 * 
 * @throws {TRPCError} 401 if user is not authenticated
 * @throws {TRPCError} 400 if parameters are invalid
 * @throws {TRPCError} 500 if recommendation engine fails
 * 
 * @performance
 * - Average response time: 200-500ms
 * - Cache duration: 1 hour
 * - Database queries: 2-3
 * 
 * @see {@link Song} for song structure
 * @see {@link RecommendationResult} for return type
 */
export const getRecommendations = protectedProcedure
  .input(
    z.object({
      limit: z.number().min(1).max(100).default(20),
      genre: z.string().optional(),
      excludeArtistId: z.string().optional(),
    })
  )
  .query(async ({ ctx, input }) => {
    // Implementation
  });
```

### tRPC Mutation

```typescript
/**
 * Create a new playlist for the user.
 * 
 * Creates a new playlist with the given name and optional description.
 * The user becomes the owner and can add songs, invite collaborators,
 * and manage sharing settings.
 * 
 * @procedure
 * @access Protected (requires authentication)
 * @method POST
 * 
 * @input
 * @param {string} name - Playlist name (1-100 characters)
 * @param {string} [description] - Playlist description (0-500 characters)
 * @param {boolean} [isPublic] - Whether playlist is publicly visible (default: false)
 * @param {string[]} [initialSongIds] - Song IDs to add initially
 * 
 * @returns {Promise<Playlist>}
 * @returns {string} id - Unique playlist identifier
 * @returns {string} name - Playlist name
 * @returns {string} [description] - Playlist description
 * @returns {number} songCount - Number of songs in playlist
 * @returns {Date} createdAt - Creation timestamp
 * 
 * @example
 * // Create a new workout playlist
 * const playlist = await trpc.playlists.create.mutate({
 *   name: 'Workout Mix',
 *   description: 'High-energy songs for the gym',
 *   isPublic: false,
 *   initialSongIds: ['song-1', 'song-2', 'song-3']
 * });
 * 
 * @throws {TRPCError} 401 if user is not authenticated
 * @throws {TRPCError} 400 if name is empty or too long
 * @throws {TRPCError} 409 if playlist name already exists
 * @throws {TRPCError} 500 if database operation fails
 * 
 * @validation
 * - Name: Required, 1-100 characters, no special characters
 * - Description: Optional, max 500 characters
 * - Song IDs: Must be valid song IDs
 * 
 * @see {@link Playlist} for return type structure
 */
export const createPlaylist = protectedProcedure
  .input(
    z.object({
      name: z.string().min(1).max(100),
      description: z.string().max(500).optional(),
      isPublic: z.boolean().default(false),
      initialSongIds: z.array(z.string()).optional(),
    })
  )
  .mutation(async ({ ctx, input }) => {
    // Implementation
  });
```

---

## Comment Guidelines

### Inline Comments

```typescript
// Use for explaining WHY, not WHAT
// ✅ Good
const delay = 300; // Wait for animation to complete before showing next screen

// ❌ Bad
const delay = 300; // Set delay to 300

// ✅ Good - Explaining complex logic
// We multiply by 1000 because Firebase timestamps are in milliseconds
// but our API expects seconds
const timestamp = Date.now() / 1000;

// ❌ Bad - Obvious from code
// Increment counter
counter++;
```

### Block Comments

```typescript
// ✅ Good - Explaining algorithm
/*
 * Implements exponential backoff for API retries.
 * Starts with 100ms delay, doubles on each retry, max 10 seconds.
 * This prevents overwhelming the server during outages.
 */
function calculateBackoffDelay(retryCount: number): number {
  return Math.min(100 * Math.pow(2, retryCount), 10000);
}

// ❌ Bad - Too verbose
/*
 * This function takes a number as input and returns a number as output.
 * The input represents the retry count.
 * The output represents the delay in milliseconds.
 */
```

### TODO Comments

```typescript
// Use for tracking work that needs to be done
// ✅ Good
// TODO: Implement caching for recommendations (performance optimization)
// TODO: Add error handling for network timeouts (bug fix)
// TODO: Migrate to new analytics API (technical debt)

// Include context and priority when helpful
// TODO(HIGH): Fix memory leak in audio player
// TODO(LOW): Refactor playlist sorting logic
```

---

## Examples

### Complete Function with Documentation

```typescript
/**
 * Calculates the user's listening statistics for a given time period.
 * 
 * Aggregates data from the user's listening history to provide insights
 * about their music consumption patterns, favorite artists, and genres.
 * Results are cached for 1 hour to improve performance.
 * 
 * @async
 * @param {string} userId - The user's unique identifier
 * @param {TimeRange} timeRange - The period to calculate stats for
 * @returns {Promise<ListeningStats>} User's listening statistics
 * 
 * @example
 * const stats = await calculateListeningStats('user-123', 'last_30_days');
 * console.log(stats.totalSongsStreamed); // 1234
 * console.log(stats.topArtist.name); // "The Beatles"
 * 
 * @throws {Error} If userId is invalid
 * @throws {Error} If database query fails
 * 
 * @performance
 * - Execution time: 100-500ms (cached: <10ms)
 * - Database queries: 3-4
 * - Cache duration: 1 hour
 * 
 * @see {@link ListeningStats} for return type
 * @see {@link TimeRange} for available time ranges
 */
export async function calculateListeningStats(
  userId: string,
  timeRange: TimeRange
): Promise<ListeningStats> {
  // Check cache first
  const cacheKey = `stats:${userId}:${timeRange}`;
  const cached = await cache.get(cacheKey);
  if (cached) {
    return cached;
  }

  // Get listening history for time period
  const history = await db.query.listeningHistory.findMany({
    where: and(
      eq(listeningHistory.userId, userId),
      gte(listeningHistory.playedAt, getTimeRangeStart(timeRange))
    ),
    with: { song: { with: { artist: true } } },
  });

  // Calculate statistics
  const stats: ListeningStats = {
    totalSongsStreamed: history.length,
    totalListeningTime: history.reduce((sum, h) => sum + h.duration, 0),
    topArtist: calculateTopArtist(history),
    topGenre: calculateTopGenre(history),
    uniqueArtists: new Set(history.map(h => h.song.artistId)).size,
    uniqueGenres: new Set(history.map(h => h.song.genre)).size,
  };

  // Cache results
  await cache.set(cacheKey, stats, 3600); // 1 hour

  return stats;
}
```

### Complete Component with Documentation

```typescript
/**
 * UserProfile Component
 * 
 * Displays comprehensive user profile including listening statistics,
 * favorite artists, public playlists, and follower/following lists.
 * Supports both viewing own profile and other users' profiles.
 * 
 * Features:
 * - User information and avatar
 * - Listening statistics
 * - Top artists and songs
 * - Public playlists
 * - Follow/unfollow functionality
 * - Share profile
 * 
 * @component
 * @param {UserProfileProps} props
 * @param {string} props.userId - ID of user to display
 * @param {boolean} [props.isOwnProfile] - Whether viewing own profile
 * @param {Function} [props.onFollow] - Callback when follow button clicked
 * @returns {React.ReactElement} The user profile page
 * 
 * @example
 * return (
 *   <UserProfile
 *     userId="user-123"
 *     isOwnProfile={true}
 *     onFollow={() => followUser('user-123')}
 *   />
 * )
 * 
 * @hooks
 * - useQuery: Fetch user profile data
 * - useState: Manage UI state (tab selection, etc)
 * - useEffect: Load profile data on mount
 * 
 * @performance
 * - Lazy load profile sections
 * - Paginate playlists (10 per page)
 * - Cache user data for 5 minutes
 */
export function UserProfile({
  userId,
  isOwnProfile = false,
  onFollow,
}: UserProfileProps) {
  // Fetch user profile
  const { data: user, isLoading } = trpc.users.getProfile.useQuery({ userId });
  
  // Fetch listening stats
  const { data: stats } = trpc.analytics.getListeningStats.useQuery({ userId });

  if (isLoading) return <ProfileSkeleton />;
  if (!user) return <NotFound />;

  return (
    <div className="user-profile">
      {/* Profile header with avatar and stats */}
      <ProfileHeader user={user} stats={stats} />
      
      {/* Tabs for different profile sections */}
      <ProfileTabs
        user={user}
        isOwnProfile={isOwnProfile}
        onFollow={onFollow}
      />
    </div>
  );
}
```

---

## Documentation Checklist

Before committing code, ensure:

- [ ] All public functions have JSDoc comments
- [ ] All public components have component documentation
- [ ] All complex logic has inline comments explaining WHY
- [ ] All types/interfaces are documented
- [ ] All API procedures are documented
- [ ] Examples are provided for complex features
- [ ] Error cases are documented
- [ ] Performance considerations are noted
- [ ] Related documentation is linked with @see tags
- [ ] Documentation is accurate and up-to-date

---

**Last Updated**: November 2024
**Version**: 1.0


---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
