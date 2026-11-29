# Real-Time Integration Guide

## Overview

MusicStream (Streama) features comprehensive real-time data integration across all 60+ sidebar menu features. This document outlines the real-time architecture, data providers, and integration patterns.

## Architecture

### Real-Time Data Flow

```
User Interface (React Components)
        ↓
useRealtimeFeatures Hooks
        ↓
tRPC Queries/Mutations (realtimeFeatures router)
        ↓
Real-Time Data Provider Service
        ↓
Database & Cache Layer
```

### Data Caching Strategy

All real-time data uses intelligent caching with TTL (Time-To-Live):

- **Trending Content**: 5 minutes
- **Leaderboards**: 5 minutes
- **User Stats**: 5 minutes
- **Active Users**: 1 minute
- **Notifications**: 30 seconds
- **User Tasks**: 2 minutes
- **Achievements**: 10 minutes
- **Subscriptions**: 10 minutes
- **Payments**: 10 minutes

## Real-Time Data Providers

### 1. Trending Content Provider

**Function**: `getTrendingContent(limit: number)`

Returns trending music, videos, and podcasts based on play counts over the last 7 days.

```typescript
const { trending, isLoading } = useTrendingContent(10);
```

**Use Cases**:
- Home dashboard trending section
- Discover page recommendations
- Social feed trending items

### 2. Leaderboard Provider

**Function**: `getLeaderboardData(limit: number)`

Returns top users ranked by points.

```typescript
const { leaderboard, refresh } = useLeaderboard(10);
```

**Use Cases**:
- Leaderboards page
- Social hub rankings
- Achievement tracking

### 3. Active Users Provider

**Function**: `getActiveUsers(limit: number)`

Returns users active in the last 24 hours.

```typescript
const { activeUsers } = useActiveUsers(10);
```

**Use Cases**:
- Active Users page
- Social presence indicators
- Real-time user count

### 4. User Activity Feed Provider

**Function**: `getUserActivityFeed(userId: number, limit: number)`

Returns user's recent point transactions and activities.

```typescript
const { activity, refetch } = useUserActivity(20);
```

**Use Cases**:
- User dashboard activity section
- Profile activity timeline
- Social feed personal activities

### 5. User Statistics Provider

**Function**: `getUserStatistics(userId: number)`

Returns comprehensive user statistics including points, subscription status, and recent activities.

```typescript
const { stats, refresh } = useUserStats();
```

**Use Cases**:
- User profile page
- Dashboard statistics
- Account overview

### 6. User Tasks Provider

**Function**: `getUserTaskProgress(userId: number)`

Returns user's active and completed tasks.

```typescript
const { tasks } = useUserTasks();
```

**Use Cases**:
- Tasks & Rewards page
- Task tracking dashboard
- Progress monitoring

### 7. Achievements Provider

**Function**: `getUserAchievements(userId: number)`

Returns user's unlocked achievements.

```typescript
const { achievements } = useUserAchievements();
```

**Use Cases**:
- Achievements page
- Profile badges section
- Achievement showcase

### 8. Search Suggestions Provider

**Function**: `getSearchSuggestions(query: string, limit: number)`

Returns real-time search suggestions.

```typescript
const { suggestions } = useSearchSuggestions(query, 10);
```

**Use Cases**:
- Advanced search page
- Search bar autocomplete
- Discovery search

### 9. Notifications Provider

**Function**: `getUserNotifications(userId: number, limit: number)`

Returns user's notifications.

```typescript
const { notifications, refetch } = useNotifications(20);
```

**Use Cases**:
- Notification center
- Real-time alerts
- Activity notifications

### 10. Subscription Status Provider

**Function**: `getSubscriptionStatus(userId: number)`

Returns user's subscription details and remaining days.

```typescript
const { subscription, refresh } = useSubscriptionStatus();
```

**Use Cases**:
- Subscriptions page
- Account settings
- Renewal reminders

### 11. Payment History Provider

**Function**: `getPaymentHistory(userId: number, limit: number)`

Returns user's payment transactions.

```typescript
const { payments } = usePaymentHistory(10);
```

**Use Cases**:
- Payments page
- Transaction history
- Invoice tracking

## Real-Time Hooks API

### Core Hooks

#### `useTrendingContent(limit?)`
- **Returns**: `{ trending, isLoading, error, refetch }`
- **Refetch Interval**: 5 minutes
- **Protected**: No

#### `useLeaderboard(limit?)`
- **Returns**: `{ leaderboard, isLoading, error, refetch, refresh }`
- **Refetch Interval**: 5 minutes
- **Protected**: No

#### `useActiveUsers(limit?)`
- **Returns**: `{ activeUsers, isLoading, error, refetch }`
- **Refetch Interval**: 1 minute
- **Protected**: No

#### `useUserActivity(limit?)`
- **Returns**: `{ activity, isLoading, error, refetch }`
- **Refetch Interval**: 1 minute
- **Protected**: Yes

#### `useUserStats()`
- **Returns**: `{ stats, isLoading, error, refetch, refresh }`
- **Refetch Interval**: 5 minutes
- **Protected**: Yes

#### `useUserTasks()`
- **Returns**: `{ tasks, isLoading, error, refetch }`
- **Refetch Interval**: 2 minutes
- **Protected**: Yes

#### `useUserAchievements()`
- **Returns**: `{ achievements, isLoading, error, refetch }`
- **Refetch Interval**: 10 minutes
- **Protected**: Yes

#### `useSearchSuggestions(query, limit?)`
- **Returns**: `{ suggestions, isLoading, error }`
- **Refetch Interval**: On-demand
- **Protected**: No
- **Note**: Only enabled when query length >= 2

#### `useNotifications(limit?)`
- **Returns**: `{ notifications, isLoading, error, refetch }`
- **Refetch Interval**: 30 seconds
- **Protected**: Yes

#### `useSubscriptionStatus()`
- **Returns**: `{ subscription, isLoading, error, refetch, refresh }`
- **Refetch Interval**: 10 minutes
- **Protected**: Yes

#### `usePaymentHistory(limit?)`
- **Returns**: `{ payments, isLoading, error, refetch }`
- **Refetch Interval**: 10 minutes
- **Protected**: Yes

## Integration Examples

### Example 1: Real-Time Trending on Home Page

```typescript
import { useTrendingContent } from '@/hooks/useRealtimeFeatures';

export function TrendingSection() {
  const { trending, isLoading } = useTrendingContent(10);

  if (isLoading) return <Skeleton />;

  return (
    <div className="trending-section">
      {trending?.map(item => (
        <TrendingCard key={item.contentId} item={item} />
      ))}
    </div>
  );
}
```

### Example 2: Real-Time Leaderboard with Refresh

```typescript
import { useLeaderboard } from '@/hooks/useRealtimeFeatures';
import { Button } from '@/components/ui/button';

export function LeaderboardPage() {
  const { leaderboard, isLoading, refresh } = useLeaderboard(20);

  return (
    <div>
      <Button onClick={() => refresh()}>Refresh</Button>
      {leaderboard?.map((user, index) => (
        <LeaderboardRow key={user.userId} rank={index + 1} user={user} />
      ))}
    </div>
  );
}
```

### Example 3: Real-Time User Stats with Auto-Refresh

```typescript
import { useUserStats } from '@/hooks/useRealtimeFeatures';

export function UserDashboard() {
  const { stats, isLoading } = useUserStats();

  return (
    <div className="dashboard">
      <StatCard label="Points" value={stats?.points} />
      <StatCard label="Subscription" value={stats?.subscriptionTier} />
      <ActivityFeed activities={stats?.recentActivities} />
    </div>
  );
}
```

### Example 4: Real-Time Search Suggestions

```typescript
import { useSearchSuggestions } from '@/hooks/useRealtimeFeatures';
import { useState } from 'react';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const { suggestions, isLoading } = useSearchSuggestions(query, 10);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search..."
      />
      {suggestions && (
        <ul className="suggestions">
          {suggestions.map(item => (
            <li key={item.id}>{item.title}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

## Cache Management

### Manual Cache Clearing

```typescript
import { useClearCache } from '@/hooks/useRealtimeFeatures';

export function CacheControls() {
  const { clearCache } = useClearCache();

  return (
    <>
      <button onClick={() => clearCache()}>Clear All Cache</button>
      <button onClick={() => clearCache('trending:10')}>Clear Trending</button>
    </>
  );
}
```

### Force Refresh

```typescript
import { useRefreshTrending } from '@/hooks/useRealtimeFeatures';

export function RefreshButton() {
  const { refresh, isRefreshing } = useRefreshTrending(10);

  return (
    <button onClick={() => refresh()} disabled={isRefreshing}>
      {isRefreshing ? 'Refreshing...' : 'Refresh Trending'}
    </button>
  );
}
```

## Performance Optimization

### 1. Selective Data Loading

Only load data when needed:

```typescript
// Only fetch when component is visible
const { data } = useLeaderboard(10, {
  enabled: isVisible,
});
```

### 2. Pagination

Use pagination for large datasets:

```typescript
const [page, setPage] = useState(1);
const limit = 20;
const offset = (page - 1) * limit;

const { notifications } = useNotifications(limit);
```

### 3. Debounced Search

Debounce search queries:

```typescript
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

export function SearchComponent() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const { suggestions } = useSearchSuggestions(debouncedQuery, 10);

  return <input onChange={(e) => setQuery(e.target.value)} />;
}
```

## Real-Time Updates

### WebSocket Integration (Future)

For true real-time updates without polling:

```typescript
// Future implementation
const { data } = useRealtimeSubscription('trending', {
  onUpdate: (newData) => {
    console.log('Trending updated:', newData);
  },
});
```

### Server-Sent Events (SSE)

Alternative to WebSocket:

```typescript
// Future implementation
const { data } = useServerSentEvents('notifications', {
  onEvent: (event) => {
    console.log('New notification:', event);
  },
});
```

## Troubleshooting

### Data Not Updating

1. Check cache TTL settings
2. Manually trigger refresh
3. Clear cache and reload
4. Check network tab for API errors

### Performance Issues

1. Reduce refetch intervals
2. Implement pagination
3. Use selective data loading
4. Check for N+1 query problems

### Authentication Issues

1. Verify user is authenticated
2. Check protected procedure permissions
3. Verify JWT token validity
4. Check CORS settings

## Best Practices

1. **Use appropriate refetch intervals** - Balance between freshness and performance
2. **Implement error boundaries** - Handle data loading failures gracefully
3. **Show loading states** - Provide user feedback during data fetching
4. **Cache strategically** - Use TTL to prevent stale data
5. **Paginate large datasets** - Improve performance and UX
6. **Debounce search** - Reduce unnecessary API calls
7. **Monitor performance** - Track API response times
8. **Test offline scenarios** - Ensure graceful degradation

## API Reference

### tRPC Procedures

All procedures are available at `trpc.realtimeFeatures.*`

#### Public Procedures
- `trending` - Get trending content
- `leaderboard` - Get leaderboard data
- `activeUsers` - Get active users
- `searchSuggestions` - Get search suggestions

#### Protected Procedures
- `userActivity` - Get user activity feed
- `userStats` - Get user statistics
- `userTasks` - Get user tasks
- `userAchievements` - Get user achievements
- `notifications` - Get user notifications
- `subscriptionStatus` - Get subscription status
- `paymentHistory` - Get payment history

#### Mutations
- `clearCache` - Clear cache (protected)
- `refreshTrending` - Force refresh trending (public)
- `refreshLeaderboard` - Force refresh leaderboard (public)
- `refreshUserStats` - Force refresh user stats (protected)
- `refreshSubscriptionStatus` - Force refresh subscription (protected)

## Future Enhancements

1. **WebSocket Support** - Real-time push updates
2. **GraphQL Integration** - Flexible data querying
3. **Advanced Caching** - Redis integration
4. **Analytics** - Track real-time data usage
5. **Offline Support** - Service worker caching
6. **Compression** - Reduce payload size
7. **Rate Limiting** - Prevent abuse
8. **Monitoring** - Performance tracking

---

**Last Updated**: April 18, 2026
**Version**: 1.0.0
**Author**: Zachary Lafontaine
