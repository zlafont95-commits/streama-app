# WebSocket Real-Time Push System Guide

## Overview

MusicStream (Streama) features a comprehensive WebSocket real-time push system for instant updates on trending content, notifications, leaderboards, and user activities. This document provides integration guidance and best practices.

## Architecture

### WebSocket Server Infrastructure

The WebSocket server is built on the `ws` library and integrated with the Express HTTP server:

```
HTTP Server (Express)
    ↓
WebSocket Server (ws)
    ↓
Connection Manager
    ↓
Event Emitters → Broadcast to Subscribers
```

### Connection Flow

1. **Client connects** to `/api/ws` endpoint
2. **Server assigns** unique client ID
3. **Client subscribes** to channels
4. **Server broadcasts** updates to all subscribers
5. **Client receives** real-time updates

## Server-Side Components

### WebSocket Manager (`server/websocket/wsServer.ts`)

Manages WebSocket connections and subscriptions:

```typescript
// Initialize WebSocket server
const wsManager = initializeWebSocket(httpServer);

// Broadcast to channel subscribers
wsManager.broadcast('trending', {
  contentId: 1,
  title: 'New Track',
  playCount: 1500,
});

// Get connection statistics
const stats = wsManager.getStats();
// Output: { totalConnections: 42, totalChannels: 8, channels: [...] }
```

### Event Emitters

Seven specialized event emitters handle different real-time scenarios:

#### 1. TrendingEventEmitter
Emits trending content updates every minute:

```typescript
const trendingEmitter = getTrendingEmitter();
trendingEmitter.emitTrendingUpdate();
```

#### 2. LeaderboardEventEmitter
Emits leaderboard updates every 30 seconds:

```typescript
const leaderboardEmitter = getLeaderboardEmitter();
leaderboardEmitter.emitLeaderboardUpdate();
```

#### 3. NotificationEventEmitter
Emits notifications to specific users or broadcast:

```typescript
const notificationEmitter = getNotificationEmitter();

// Send to specific user
notificationEmitter.emitNotification(userId, {
  type: 'achievement_unlocked',
  title: 'New Badge!',
});

// Broadcast to all users
notificationEmitter.emitBroadcastNotification({
  type: 'system_announcement',
  message: 'Server maintenance in 1 hour',
});
```

#### 4. ActivityEventEmitter
Emits user activity and feed updates:

```typescript
const activityEmitter = getActivityEmitter();
activityEmitter.emitUserActivity(userId, {
  type: 'song_played',
  songId: 123,
});
```

#### 5. PresenceEventEmitter
Emits user online/offline status:

```typescript
const presenceEmitter = getPresenceEmitter();
presenceEmitter.emitUserOnline(userId, 'online');
```

#### 6. AchievementEventEmitter
Emits achievement unlocked events:

```typescript
const achievementEmitter = getAchievementEmitter();
achievementEmitter.emitAchievementUnlocked(userId, {
  id: 'first_song',
  name: 'First Song Played',
  icon: '🎵',
});
```

#### 7. PaymentEventEmitter
Emits payment and subscription updates:

```typescript
const paymentEmitter = getPaymentEmitter();
paymentEmitter.emitPaymentCompleted(userId, {
  amount: 9.99,
  currency: 'USD',
  tier: 'premium',
});
```

## Client-Side Integration

### WebSocket Connection Hook

```typescript
import { useWebSocket } from '@/hooks/useWebSocket';

function MyComponent() {
  const { isConnected, error, ws } = useWebSocket();

  if (!isConnected) return <div>Connecting...</div>;
  if (error) return <div>Connection error: {error.message}</div>;

  return <div>Connected!</div>;
}
```

### Channel Subscription Hook

```typescript
import { useWebSocketChannel } from '@/hooks/useWebSocket';

function TrendingComponent() {
  const [trending, setTrending] = useState([]);

  useWebSocketChannel('trending', (data) => {
    setTrending((prev) => [data, ...prev].slice(0, 10));
  });

  return (
    <div>
      {trending.map((item) => (
        <TrendingCard key={item.contentId} item={item} />
      ))}
    </div>
  );
}
```

### Pre-Built Hooks

#### Real-Time Trending
```typescript
import { useWebSocketTrending } from '@/hooks/useWebSocket';

function TrendingSection() {
  const { trending, isLoading } = useWebSocketTrending();
  // Auto-updates as new trending items arrive
}
```

#### Real-Time Leaderboard
```typescript
import { useWebSocketLeaderboard } from '@/hooks/useWebSocket';

function LeaderboardPage() {
  const { leaderboard, isLoading } = useWebSocketLeaderboard();
  // Auto-updates as rankings change
}
```

#### Real-Time Notifications
```typescript
import { useWebSocketNotifications } from '@/hooks/useWebSocket';

function NotificationCenter() {
  const { notifications, isLoading } = useWebSocketNotifications(userId);
  // Receives notifications instantly
}
```

#### Real-Time Activity
```typescript
import { useWebSocketActivity } from '@/hooks/useWebSocket';

function ActivityFeed() {
  const { activity, isLoading } = useWebSocketActivity(userId);
  // Updates as user performs actions
}
```

#### Real-Time Presence
```typescript
import { useWebSocketPresence } from '@/hooks/useWebSocket';

function OnlineUsers() {
  const { onlineUsers } = useWebSocketPresence();
  // Map of userId -> status (online/idle/offline)
}
```

#### Real-Time Achievements
```typescript
import { useWebSocketAchievements } from '@/hooks/useWebSocket';

function AchievementNotifier() {
  const { achievements } = useWebSocketAchievements(userId);
  // Notified instantly when achievements unlock
}
```

#### Real-Time Payments
```typescript
import { useWebSocketPayments } from '@/hooks/useWebSocket';

function PaymentTracker() {
  const { payments } = useWebSocketPayments(userId);
  // Tracks payment transactions in real-time
}
```

## WebSocket Message Protocol

### Client → Server

#### Subscribe to Channel
```json
{
  "type": "subscribe",
  "channel": "trending",
  "userId": 123
}
```

#### Unsubscribe from Channel
```json
{
  "type": "unsubscribe",
  "channel": "trending"
}
```

#### Ping (Keep-Alive)
```json
{
  "type": "ping"
}
```

### Server → Client

#### Connection Confirmation
```json
{
  "type": "connected",
  "clientId": "client_1234567890_abc123",
  "timestamp": "2026-04-18T08:30:00.000Z"
}
```

#### Subscription Confirmation
```json
{
  "type": "subscribed",
  "channel": "trending",
  "timestamp": "2026-04-18T08:30:00.000Z"
}
```

#### Data Update
```json
{
  "type": "update",
  "channel": "trending",
  "data": {
    "contentId": 1,
    "title": "Summer Vibes",
    "artist": "DJ Sunset",
    "playCount": 1250
  },
  "timestamp": "2026-04-18T08:30:00.000Z"
}
```

#### Pong Response
```json
{
  "type": "pong",
  "timestamp": "2026-04-18T08:30:00.000Z"
}
```

#### Error
```json
{
  "type": "error",
  "message": "Invalid message format"
}
```

## Channel Reference

### Public Channels (No Authentication Required)

- `trending` - Trending content updates
- `leaderboard` - Leaderboard rank changes
- `presence` - User online/offline status

### Protected Channels (Authentication Required)

- `notifications:{userId}` - User-specific notifications
- `activity:{userId}` - User activity feed
- `achievements:{userId}` - Achievement unlocks
- `payments:{userId}` - Payment transactions
- `subscriptions:{userId}` - Subscription updates
- `feed:{feedId}` - Social feed updates
- `typing:{conversationId}` - Typing indicators

## Performance Optimization

### Connection Pooling
The WebSocket manager maintains a single connection per client and reuses it for all subscriptions.

### Heartbeat Mechanism
Server sends heartbeat (ping) every 30 seconds to keep connections alive and detect stale connections.

### Message Batching
Multiple updates can be batched into a single message for efficiency.

### Selective Subscription
Clients only subscribe to channels they need, reducing server load.

## Error Handling

### Automatic Reconnection
The client automatically attempts to reconnect up to 5 times with exponential backoff.

### Connection Loss
If connection is lost, cached data is preserved and updates resume when reconnected.

### Invalid Messages
Invalid messages are logged and ignored without crashing the connection.

## Best Practices

1. **Subscribe Selectively** - Only subscribe to channels your component needs
2. **Unsubscribe on Unmount** - Clean up subscriptions when components unmount
3. **Handle Errors Gracefully** - Provide fallback UI when WebSocket is unavailable
4. **Implement Loading States** - Show loading indicators while waiting for initial data
5. **Debounce Updates** - For high-frequency updates, debounce rendering
6. **Monitor Connection Health** - Track connection status and display indicators
7. **Test Offline Scenarios** - Ensure app works when WebSocket is unavailable
8. **Use Appropriate Channels** - Choose between public/protected channels based on data sensitivity

## Troubleshooting

### Connection Fails
- Check browser console for errors
- Verify WebSocket server is running
- Check firewall/proxy settings
- Ensure `/api/ws` endpoint is accessible

### No Updates Received
- Verify subscription to correct channel
- Check browser DevTools Network tab for WebSocket frames
- Ensure server is broadcasting to channel
- Check message handler is registered

### High Memory Usage
- Unsubscribe from unused channels
- Limit number of cached items
- Implement pagination for large datasets
- Monitor connection count

### Stale Data
- Use refresh mutations to force updates
- Clear cache periodically
- Implement data validation
- Use timestamps to detect stale data

## Future Enhancements

1. **Message Compression** - Reduce payload size with compression
2. **Binary Protocol** - Use binary format for better performance
3. **Message Encryption** - Encrypt sensitive data in transit
4. **Rate Limiting** - Prevent abuse with rate limiting
5. **Analytics** - Track WebSocket usage and performance
6. **Clustering** - Support multiple server instances with Redis adapter
7. **Backpressure Handling** - Handle slow clients gracefully
8. **Custom Protocols** - Support custom message types

## API Reference

### Server Functions

```typescript
// Initialize WebSocket server
initializeWebSocket(httpServer: HTTPServer): WebSocketManager

// Get WebSocket manager instance
getWebSocketManager(): WebSocketManager | null

// Shutdown WebSocket server
shutdownWebSocket(): void

// Initialize event emitters
initializeEventEmitters(): void

// Get specific event emitter
getTrendingEmitter(): TrendingEventEmitter | null
getLeaderboardEmitter(): LeaderboardEventEmitter | null
getNotificationEmitter(): NotificationEventEmitter | null
getActivityEmitter(): ActivityEventEmitter | null
getPresenceEmitter(): PresenceEventEmitter | null
getAchievementEmitter(): AchievementEventEmitter | null
getPaymentEmitter(): PaymentEventEmitter | null

// Shutdown event emitters
shutdownEventEmitters(): void
```

### Client Hooks

```typescript
// Core connection hook
useWebSocket(): { isConnected, error, ws }

// Channel subscription hook
useWebSocketChannel<T>(channel, onMessage, userId?): void

// Pre-built hooks
useWebSocketTrending(): { trending, isLoading }
useWebSocketLeaderboard(): { leaderboard, isLoading }
useWebSocketNotifications(userId): { notifications, isLoading }
useWebSocketActivity(userId): { activity, isLoading }
useWebSocketPresence(): { onlineUsers }
useWebSocketAchievements(userId): { achievements }
useWebSocketPayments(userId): { payments }
```

---

**Last Updated**: April 18, 2026
**Version**: 1.0.0
**Author**: Zachary Lafontaine
