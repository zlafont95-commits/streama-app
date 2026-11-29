# MusicStream API Integration Guide

Complete guide for integrating MusicStream APIs into your applications.

---

## Quick Start

### 1. Authentication Setup

```javascript
import { trpc } from '@/lib/trpc';

// Get JWT token
const token = localStorage.getItem('auth_token');

// Set authorization header
const client = trpc.createClient({
  headers: {
    Authorization: `Bearer ${token}`
  }
});
```

### 2. Basic API Call

```javascript
// Get user profile
const profile = await trpc.user.getProfile.query();

console.log(profile);
// Output: { id, email, username, avatar, points, ... }
```

### 3. Error Handling

```javascript
try {
  const result = await trpc.user.getProfile.query();
} catch (error) {
  if (error.code === 'UNAUTHORIZED') {
    // Handle authentication error
    redirectToLogin();
  } else if (error.code === 'NOT_FOUND') {
    // Handle not found
    showNotFoundMessage();
  } else {
    // Handle other errors
    showErrorMessage(error.message);
  }
}
```

---

## Common Integration Patterns

### Pattern 1: User Authentication

```javascript
// Login
const login = async (email, password) => {
  try {
    const result = await trpc.auth.login.mutate({
      email,
      password
    });
    
    localStorage.setItem('auth_token', result.token);
    return result;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};

// Get current user
const getCurrentUser = async () => {
  try {
    return await trpc.user.getProfile.query();
  } catch (error) {
    if (error.code === 'UNAUTHORIZED') {
      localStorage.removeItem('auth_token');
    }
    throw error;
  }
};
```

### Pattern 2: Pagination

```javascript
// Fetch paginated results
const fetchFriends = async (page = 1, pageSize = 50) => {
  const offset = (page - 1) * pageSize;
  
  try {
    const result = await trpc.social.getFriends.query({
      limit: pageSize,
      offset: offset
    });
    
    return {
      items: result.friends,
      total: result.total,
      hasMore: offset + pageSize < result.total
    };
  } catch (error) {
    console.error('Failed to fetch friends:', error);
    throw error;
  }
};
```

### Pattern 3: Real-time Updates

```javascript
// Subscribe to notifications
const subscribeToNotifications = (userId) => {
  return trpc.notifications.subscribe.subscribe(
    { userId },
    {
      onData: (notification) => {
        console.log('New notification:', notification);
        updateNotificationUI(notification);
      },
      onError: (error) => {
        console.error('Subscription error:', error);
      }
    }
  );
};
```

### Pattern 4: Batch Operations

```javascript
// Perform multiple operations
const batchUpdate = async (updates) => {
  try {
    const results = await Promise.all(
      updates.map(update => 
        trpc[update.router][update.procedure].mutate(update.data)
      )
    );
    
    return results;
  } catch (error) {
    console.error('Batch update failed:', error);
    throw error;
  }
};

// Usage
await batchUpdate([
  { router: 'user', procedure: 'updateProfile', data: { username: 'newname' } },
  { router: 'user', procedure: 'updateAvatar', data: { avatar: 'url' } }
]);
```

### Pattern 5: Caching

```javascript
// Simple cache implementation
const cache = new Map();

const cachedQuery = async (key, queryFn, ttl = 300000) => {
  if (cache.has(key)) {
    const { data, timestamp } = cache.get(key);
    if (Date.now() - timestamp < ttl) {
      return data;
    }
  }
  
  const data = await queryFn();
  cache.set(key, { data, timestamp: Date.now() });
  return data;
};

// Usage
const friends = await cachedQuery(
  'user_friends',
  () => trpc.social.getFriends.query({ limit: 50 }),
  600000 // 10 minutes
);
```

---

## Feature Integration Examples

### Integrating User Profile

```javascript
import { useQuery } from '@tanstack/react-query';

export function UserProfile() {
  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['user', 'profile'],
    queryFn: () => trpc.user.getProfile.query()
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <h1>{profile.username}</h1>
      <p>Points: {profile.points}</p>
      <p>Level: {profile.level}</p>
    </div>
  );
}
```

### Integrating Payments

```javascript
export async function handleSubscription(priceId) {
  try {
    // Create checkout session
    const session = await trpc.stripe.createCheckoutSession.mutate({
      priceId,
      successUrl: `${window.location.origin}/success`,
      cancelUrl: `${window.location.origin}/cancel`
    });

    // Redirect to Stripe checkout
    window.location.href = session.url;
  } catch (error) {
    console.error('Checkout failed:', error);
    showErrorMessage('Failed to create checkout session');
  }
}
```

### Integrating Social Features

```javascript
export async function addFriend(userId) {
  try {
    await trpc.social.sendFriendRequest.mutate({ userId });
    showSuccessMessage('Friend request sent');
  } catch (error) {
    if (error.code === 'CONFLICT') {
      showErrorMessage('Friend request already sent');
    } else {
      showErrorMessage('Failed to send friend request');
    }
  }
}

export async function getFriendsWithStatus() {
  const friends = await trpc.social.getFriends.query({ limit: 100 });
  const activeUsers = await trpc.social.getActiveUsers.query({ limit: 100 });
  
  return friends.map(friend => ({
    ...friend,
    isActive: activeUsers.some(u => u.id === friend.id)
  }));
}
```

### Integrating Notifications

```javascript
export function NotificationCenter() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Fetch initial notifications
    trpc.notifications.getNotifications.query({ limit: 50 })
      .then(setNotifications);

    // Subscribe to new notifications
    const unsubscribe = subscribeToNotifications(userId);

    return unsubscribe;
  }, []);

  const markAsRead = async (notificationId) => {
    await trpc.notifications.markAsRead.mutate({ notificationId });
    setNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  };

  return (
    <div>
      {notifications.map(notif => (
        <NotificationItem
          key={notif.id}
          notification={notif}
          onRead={() => markAsRead(notif.id)}
        />
      ))}
    </div>
  );
}
```

### Integrating Analytics

```javascript
export async function getDetailedAnalytics() {
  const userAnalytics = await trpc.analytics.getUserAnalytics.query({
    timeRange: 'month'
  });

  const paymentAnalytics = await trpc.paymentAnalytics.getAnalytics.query({
    dateRange: '30days'
  });

  return {
    engagement: {
      songs: userAnalytics.totalSongsStreamed,
      videos: userAnalytics.totalVideosWatched,
      podcasts: userAnalytics.totalPodcastsListened,
      topGenres: userAnalytics.topGenres
    },
    revenue: {
      total: paymentAnalytics.totalRevenue,
      transactions: paymentAnalytics.totalTransactions,
      conversionRate: paymentAnalytics.conversionRate
    }
  };
}
```

---

## Advanced Integration Topics

### Implementing Infinite Scroll

```javascript
export function InfiniteScrollFriends() {
  const [friends, setFriends] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const loadMore = async () => {
    const result = await trpc.social.getFriends.query({
      limit: 50,
      offset
    });

    setFriends(prev => [...prev, ...result.friends]);
    setOffset(prev => prev + 50);
    setHasMore(offset + 50 < result.total);
  };

  return (
    <InfiniteScroll
      dataLength={friends.length}
      next={loadMore}
      hasMore={hasMore}
      loader={<div>Loading...</div>}
    >
      {friends.map(friend => (
        <FriendCard key={friend.id} friend={friend} />
      ))}
    </InfiniteScroll>
  );
}
```

### Implementing Real-time Sync

```javascript
export function useRealtimeSync(entityType, entityId) {
  const [data, setData] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubscribe = trpc[entityType].subscribe.subscribe(
      { id: entityId },
      {
        onData: (update) => {
          setData(update);
          queryClient.invalidateQueries([entityType, entityId]);
        }
      }
    );

    return unsubscribe;
  }, [entityType, entityId]);

  return data;
}
```

### Implementing Optimistic Updates

```javascript
export async function optimisticFriendRequest(userId) {
  const queryClient = useQueryClient();

  // Optimistically update UI
  queryClient.setQueryData(['social', 'friends'], (old) => [
    ...old,
    { id: userId, status: 'pending' }
  ]);

  try {
    // Make actual API call
    await trpc.social.sendFriendRequest.mutate({ userId });
  } catch (error) {
    // Revert optimistic update on error
    queryClient.invalidateQueries(['social', 'friends']);
    throw error;
  }
}
```

---

## Performance Optimization

### 1. Query Deduplication

```javascript
// Automatically deduplicates identical queries
const client = trpc.createClient({
  dedupingInterval: 1000 // 1 second
});
```

### 2. Request Batching

```javascript
// Batch multiple requests
const [profile, friends, notifications] = await Promise.all([
  trpc.user.getProfile.query(),
  trpc.social.getFriends.query({ limit: 50 }),
  trpc.notifications.getNotifications.query({ limit: 20 })
]);
```

### 3. Lazy Loading

```javascript
// Load data only when needed
const { data: friends, isLoading } = useQuery({
  queryKey: ['friends'],
  queryFn: () => trpc.social.getFriends.query(),
  enabled: shouldLoadFriends // Only load when needed
});
```

---

## Testing Integration

```javascript
import { describe, it, expect, beforeEach } from 'vitest';

describe('API Integration', () => {
  beforeEach(() => {
    // Setup mock client
  });

  it('should fetch user profile', async () => {
    const profile = await trpc.user.getProfile.query();
    expect(profile).toHaveProperty('id');
    expect(profile).toHaveProperty('username');
  });

  it('should handle errors', async () => {
    expect(async () => {
      await trpc.user.getProfile.query();
    }).rejects.toThrow();
  });
});
```

---

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| 401 Unauthorized | Check token validity and expiration |
| 429 Rate Limited | Implement exponential backoff |
| Network Timeout | Increase timeout or retry with backoff |
| CORS Error | Verify API CORS configuration |
| Invalid Input | Validate data before sending |

### Debug Mode

```javascript
// Enable debug logging
const client = trpc.createClient({
  debug: true,
  logger: (message) => console.log('[TRPC]', message)
});
```

---

## Support Resources

- **API Documentation**: See `API_DOCUMENTATION.md`
- **Code Examples**: https://github.com/musicstream/examples
- **Community Forum**: https://forum.musicstream.com
- **Email Support**: api-support@musicstream.com

---

*Last Updated: January 15, 2024*

---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
