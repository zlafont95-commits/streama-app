# Real-Time Search System Guide

## Overview

MusicStream (Streama) features a comprehensive real-time search system that aggregates content from multiple sources (local database, Spotify, YouTube, SoundCloud) and provides instant search results with intelligent ranking, suggestions, and trending content discovery.

## Architecture

### Search Engine Components

```
User Query
    ↓
RealtimeSearchEngine
    ├→ Local Search (Database)
    ├→ Spotify Search
    ├→ YouTube Search
    ├→ SoundCloud Search
    ↓
Deduplication & Ranking
    ↓
Result Caching
    ↓
Search Results
```

### Search Flow

1. **User enters query** in RealtimeSearchBar component
2. **tRPC search procedure** is called with query parameters
3. **Search engine aggregates** results from all sources in parallel
4. **Results are deduplicated** by title and type
5. **Results are ranked** by relevance score
6. **Results are cached** for 5 minutes
7. **Results are returned** to frontend with pagination

## Server-Side Components

### RealtimeSearchEngine (`server/services/realtimeSearchEngine.ts`)

Core search engine with multi-source aggregation:

```typescript
import { getSearchEngine } from '@/server/services/realtimeSearchEngine';

const searchEngine = getSearchEngine();

// Perform search
const results = await searchEngine.search({
  query: 'summer vibes',
  type: 'track',
  limit: 20,
  offset: 0,
  filters: { genre: 'electronic' }
});

// Get suggestions
const suggestions = await searchEngine.getSuggestions('summer', 10);

// Get trending searches
const trending = searchEngine.getTrendingSearchesPublic(10);

// Get user search history
const history = searchEngine.getSearchHistory(userId, 10);
```

### Search Sources

#### 1. Local Search
Searches local database for tracks, artists, playlists, and podcasts:

```typescript
// Searches:
// - Tracks by title, artist, album
// - Artists by name
// - Playlists by title
// - Podcasts by name
```

#### 2. Spotify Integration
Aggregates Spotify content:

```typescript
// Searches:
// - Tracks with popularity ranking
// - Artists with follower count
// - Albums with release date
// - Playlists
```

#### 3. YouTube Integration
Searches YouTube music videos:

```typescript
// Searches:
// - Music videos with view count
// - Artist channels
// - Playlists
```

#### 4. SoundCloud Integration
Searches SoundCloud independent artists:

```typescript
// Searches:
// - Tracks with play count
// - Artists with follower count
// - Playlists
```

## Client-Side Integration

### RealtimeSearchBar Component

Main search UI component with live results:

```typescript
import { RealtimeSearchBar } from '@/components/RealtimeSearchBar';

function MyLayout() {
  return (
    <div className="header">
      <RealtimeSearchBar />
    </div>
  );
}
```

### Features

- **Live search results** as user types
- **Keyboard navigation** (arrow keys, enter, escape)
- **Search history** for authenticated users
- **Trending searches** when input is empty
- **Result preview cards** with thumbnails
- **Multi-source indicators** (Local, Spotify, YouTube, SoundCloud)
- **Click outside to close** dropdown
- **Debounced search** to reduce API calls

### Search Result Structure

```typescript
interface SearchResult {
  id: string;
  type: 'track' | 'artist' | 'album' | 'playlist' | 'podcast' | 'video' | 'user';
  title: string;
  subtitle?: string;
  thumbnail?: string;
  source: 'local' | 'spotify' | 'youtube' | 'soundcloud' | 'external';
  url?: string;
  metadata?: Record<string, any>;
  relevanceScore: number;
}
```

## tRPC Procedures

### Search Procedure

```typescript
trpc.realtimeSearch.search.useQuery({
  query: 'summer vibes',
  type: 'track',
  limit: 20,
  offset: 0,
  filters: { genre: 'electronic' }
});
```

**Parameters:**
- `query` (string): Search query (1-100 characters)
- `type` (enum, optional): Result type (track, artist, album, playlist, podcast, video, user)
- `limit` (number, default 20): Results per page (1-50)
- `offset` (number, default 0): Pagination offset
- `filters` (object, optional): Additional filters

**Response:**
```typescript
{
  results: SearchResult[];
  total: number;
  query: string;
}
```

### Suggestions Procedure

```typescript
trpc.realtimeSearch.suggestions.useQuery({
  query: 'summer',
  limit: 10
});
```

**Response:**
```typescript
{
  suggestions: string[];
}
```

### Trending Procedure

```typescript
trpc.realtimeSearch.trending.useQuery({
  limit: 10
});
```

**Response:**
```typescript
{
  trending: string[];
}
```

### History Procedure (Protected)

```typescript
trpc.realtimeSearch.history.useQuery({
  limit: 10
});
```

**Response:**
```typescript
{
  history: string[];
}
```

### Clear History Procedure (Protected)

```typescript
trpc.realtimeSearch.clearHistory.useMutation();
```

### Statistics Procedure

```typescript
trpc.realtimeSearch.stats.useQuery();
```

**Response:**
```typescript
{
  cacheSize: number;
  historySize: number;
  totalCachedQueries: number;
}
```

## Relevance Ranking Algorithm

Results are ranked using a multi-factor relevance score:

1. **Exact Match Boost** (1.5x): Title exactly matches query
2. **Title Match Boost** (1.3x): Query appears in title
3. **Local Content Boost** (1.2x): Local database results prioritized
4. **Popularity Boost** (1.0-2.0x): Based on metadata popularity score
5. **Final Score Cap** (max 1.0): Normalized to 0-1 range

```typescript
// Example ranking
"Summer Vibes" (exact match) → 1.0
"Summer Vibes Remix" (title match) → 0.95
"Vibes - Summer Edition" (partial match) → 0.85
"Summer Collection" (loose match) → 0.75
```

## Caching Strategy

### Cache Configuration

- **Cache Duration**: 5 minutes
- **Cache Key**: `{query}:{type}:{filters}`
- **Cache Size**: Unlimited (in-memory)
- **Expiration**: Automatic TTL-based

### Cache Management

```typescript
// Clear all cache
searchEngine.clearCache();

// Get cache statistics
const stats = searchEngine.getCacheStats();
// { cacheSize: 42, historySize: 15, totalCachedQueries: 42 }
```

## Search History

### Features

- **Per-User History**: Separate history for each authenticated user
- **Max Items**: 20 items per user
- **Automatic Deduplication**: Duplicate queries moved to front
- **Persistent**: Stored in memory (can be extended to database)

### Management

```typescript
// Get search history
const history = searchEngine.getSearchHistory(userId, 10);

// Clear search history
searchEngine.clearSearchHistory(userId);
```

## Trending Searches

### Default Trending

```typescript
[
  'Summer Vibes',
  'Electronic Music',
  'Hip Hop Beats',
  'Chill Lofi',
  'Workout Mix',
  'Jazz Standards',
  'Indie Rock',
  'Pop Hits',
  'Classical Music',
  'R&B Classics'
]
```

### Customization

Trending searches can be dynamically updated based on:
- User search patterns
- Global search analytics
- Seasonal trends
- Featured content

## Performance Optimization

### Parallel Source Querying

All search sources are queried in parallel using `Promise.all()`:

```typescript
const [spotifyResults, youtubeResults, soundcloudResults] = await Promise.all([
  searchSpotify(...),
  searchYouTube(...),
  searchSoundCloud(...)
]);
```

### Deduplication Algorithm

Results are deduplicated by:
1. Creating unique key: `{type}:{title.toLowerCase()}`
2. Keeping highest relevance score for duplicates
3. Removing exact duplicates

### Result Caching

- Frequently searched queries are cached
- Cache automatically expires after 5 minutes
- Cache can be manually cleared

### Pagination

Results are paginated to reduce memory usage:
- Default: 20 results per page
- Maximum: 50 results per page
- Supports offset-based pagination

## Integration with Sidebar Features

### Search Feature Integration

The RealtimeSearchBar is integrated into the main layout header and accessible from:
- **Home Page**: Quick search from dashboard
- **Discover Page**: Search within discovery
- **Music/Videos/Podcasts**: Search within content type
- **Playlists**: Search within playlists
- **All Pages**: Universal search available

### Search Result Actions

When user selects a search result:
1. **Open in New Tab**: External links open in new window
2. **Navigate to Page**: Local results navigate to detail page
3. **Add to Queue**: Music results can be added to queue
4. **Add to Playlist**: Results can be added to playlists
5. **Share**: Results can be shared with others

## Error Handling

### Source Failures

If a search source fails:
- Error is caught and logged
- Empty array is returned for that source
- Other sources continue normally
- User sees partial results

### Network Errors

- Automatic retry with exponential backoff
- Graceful degradation to cached results
- User-friendly error messages

### Invalid Queries

- Queries < 1 character: Rejected
- Queries > 100 characters: Truncated
- Special characters: Escaped automatically
- Empty queries: Return trending/history

## Best Practices

1. **Debounce Search Input** - Reduce API calls while typing
2. **Cache Results** - Reuse cached results for same query
3. **Paginate Results** - Load results incrementally
4. **Show Loading State** - Indicate search is in progress
5. **Handle Errors Gracefully** - Show fallback UI
6. **Track Search Analytics** - Monitor popular searches
7. **Optimize for Mobile** - Mobile-friendly search UI
8. **Keyboard Navigation** - Support arrow keys and enter

## Troubleshooting

### No Results Returned

- Verify query is at least 1 character
- Check if search sources are accessible
- Review browser console for errors
- Check cache statistics

### Slow Search Results

- Results are being cached - second search should be faster
- Parallel source querying should be fast
- Check network latency to external APIs
- Consider reducing result limit

### Stale Results

- Cache expires after 5 minutes
- Manual cache clear available
- Results are ranked by relevance
- Trending searches update dynamically

### Duplicate Results

- Deduplication algorithm removes exact matches
- Highest relevance score is kept
- Similar results may appear from different sources
- This is intentional for source diversity

## Future Enhancements

1. **Advanced Filters** - Filter by genre, year, duration, etc.
2. **Search Analytics** - Track popular searches and trends
3. **Personalized Results** - Rank based on user preferences
4. **Auto-Complete** - Suggest queries as user types
5. **Saved Searches** - Save favorite searches
6. **Search Collections** - Group related searches
7. **Voice Search** - Search by voice input
8. **Image Search** - Search by album art
9. **Lyrics Search** - Search by lyrics content
10. **Advanced Operators** - Support search operators (AND, OR, NOT)

## API Reference

### Server Functions

```typescript
// Initialize search engine
initializeSearchEngine(): RealtimeSearchEngine

// Get search engine instance
getSearchEngine(): RealtimeSearchEngine

// Shutdown search engine
shutdownSearchEngine(): void
```

### RealtimeSearchEngine Methods

```typescript
// Perform search
search(query: SearchQuery, userId?: number): Promise<SearchResult[]>

// Get suggestions
getSuggestions(query: string, limit?: number): Promise<string[]>

// Get trending searches
getTrendingSearchesPublic(limit?: number): string[]

// Get search history
getSearchHistory(userId: number, limit?: number): string[]

// Clear search history
clearSearchHistory(userId: number): void

// Clear cache
clearCache(): void

// Get cache statistics
getCacheStats(): { cacheSize, historySize, totalCachedQueries }
```

### Client Hooks

```typescript
// Search with query
trpc.realtimeSearch.search.useQuery(input)

// Get suggestions
trpc.realtimeSearch.suggestions.useQuery(input)

// Get trending
trpc.realtimeSearch.trending.useQuery(input)

// Get history (protected)
trpc.realtimeSearch.history.useQuery(input)

// Clear history (protected)
trpc.realtimeSearch.clearHistory.useMutation()

// Get statistics
trpc.realtimeSearch.stats.useQuery()
```

---

**Last Updated**: April 20, 2026
**Version**: 1.0.0
**Author**: Zachary Lafontaine
