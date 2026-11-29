# MusicStream API Documentation

Complete reference guide for all MusicStream APIs and endpoints.

---

## Table of Contents

1. [Authentication](#authentication)
2. [Core APIs](#core-apis)
3. [Social APIs](#social-apis)
4. [Payment APIs](#payment-apis)
5. [Notification APIs](#notification-apis)
6. [Analytics APIs](#analytics-apis)
7. [Search APIs](#search-apis)
8. [Error Handling](#error-handling)
9. [Rate Limiting](#rate-limiting)
10. [Best Practices](#best-practices)

---

## Authentication

All protected endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <JWT_TOKEN>
```

### Public Endpoints
- No authentication required
- Available to all users

### Protected Endpoints
- Requires valid JWT token
- User context automatically provided

---

## Core APIs

### User Management

#### Get Current User Profile
```
GET /api/trpc/user.getProfile
```

**Response:**
```json
{
  "id": "user_123",
  "email": "user@example.com",
  "username": "username",
  "avatar": "https://...",
  "points": 450,
  "subscription": "premium",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### Update User Profile
```
POST /api/trpc/user.updateProfile
```

**Input:**
```json
{
  "username": "newusername",
  "avatar": "https://...",
  "bio": "User bio"
}
```

#### Get User Stats
```
GET /api/trpc/user.getStats
```

**Response:**
```json
{
  "totalPoints": 450,
  "level": 5,
  "achievements": 12,
  "friendsCount": 25,
  "groupsCount": 3
}
```

---

## Social APIs

### Friends Management

#### Get Friends List
```
GET /api/trpc/social.getFriends?limit=50&offset=0
```

**Parameters:**
- `limit` (number): Results per page (default: 50)
- `offset` (number): Pagination offset (default: 0)

**Response:**
```json
{
  "friends": [
    {
      "id": "friend_123",
      "username": "friend",
      "avatar": "https://...",
      "status": "online",
      "lastSeen": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 25
}
```

#### Send Friend Request
```
POST /api/trpc/social.sendFriendRequest
```

**Input:**
```json
{
  "userId": "user_456"
}
```

#### Accept Friend Request
```
POST /api/trpc/social.acceptFriendRequest
```

**Input:**
```json
{
  "requestId": "request_123"
}
```

#### Get Active Users
```
GET /api/trpc/social.getActiveUsers?limit=20
```

**Response:**
```json
{
  "activeUsers": [
    {
      "id": "user_123",
      "username": "user",
      "status": "listening",
      "currentActivity": "Playing Summer Vibes",
      "lastActive": "2024-01-15T10:35:00Z"
    }
  ]
}
```

### Groups

#### Create Group
```
POST /api/trpc/groups.createGroup
```

**Input:**
```json
{
  "name": "Music Lovers",
  "description": "Group for music enthusiasts",
  "privacy": "public"
}
```

#### Get Groups
```
GET /api/trpc/groups.getGroups?limit=20&offset=0
```

#### Join Group
```
POST /api/trpc/groups.joinGroup
```

**Input:**
```json
{
  "groupId": "group_123"
}
```

#### Get Group Members
```
GET /api/trpc/groups.getMembers?groupId=group_123&limit=50
```

---

## Payment APIs

### Subscriptions

#### Get Current Subscription
```
GET /api/trpc/stripe.getCurrentSubscription
```

**Response:**
```json
{
  "id": "sub_123",
  "plan": "premium_monthly",
  "status": "active",
  "currentPeriodStart": "2024-01-01T00:00:00Z",
  "currentPeriodEnd": "2024-02-01T00:00:00Z",
  "cancelAtPeriodEnd": false,
  "price": 9.99
}
```

#### Create Checkout Session
```
POST /api/trpc/stripe.createCheckoutSession
```

**Input:**
```json
{
  "priceId": "price_123",
  "successUrl": "https://musicstream.com/success",
  "cancelUrl": "https://musicstream.com/cancel"
}
```

**Response:**
```json
{
  "sessionId": "cs_123",
  "url": "https://checkout.stripe.com/..."
}
```

#### Cancel Subscription
```
POST /api/trpc/stripe.cancelSubscription
```

#### Get Payment History
```
GET /api/trpc/stripe.getPaymentHistory?limit=20&offset=0
```

**Response:**
```json
{
  "payments": [
    {
      "id": "pay_123",
      "amount": 9.99,
      "currency": "USD",
      "status": "succeeded",
      "date": "2024-01-01T00:00:00Z",
      "description": "Premium Monthly Subscription"
    }
  ],
  "total": 5
}
```

### PayPal Integration

#### Create PayPal Checkout
```
POST /api/trpc/paypal.createCheckout
```

**Input:**
```json
{
  "items": [
    {
      "name": "Premium Monthly",
      "price": 9.99,
      "quantity": 1
    }
  ],
  "returnUrl": "https://musicstream.com/success",
  "cancelUrl": "https://musicstream.com/cancel"
}
```

#### Get PayPal Orders
```
GET /api/trpc/paypal.getOrders?limit=20&offset=0
```

---

## Notification APIs

### Notifications

#### Get Notifications
```
GET /api/trpc/notifications.getNotifications?limit=50&offset=0&type=all
```

**Parameters:**
- `limit` (number): Results per page
- `offset` (number): Pagination offset
- `type` (string): Filter by type (friend_request, group_invite, achievement, payment, etc.)

**Response:**
```json
{
  "notifications": [
    {
      "id": "notif_123",
      "type": "friend_request",
      "title": "New Friend Request",
      "message": "John sent you a friend request",
      "read": false,
      "createdAt": "2024-01-15T10:30:00Z",
      "data": {
        "userId": "user_456"
      }
    }
  ],
  "total": 15,
  "unreadCount": 3
}
```

#### Mark as Read
```
POST /api/trpc/notifications.markAsRead
```

**Input:**
```json
{
  "notificationId": "notif_123"
}
```

#### Mark All as Read
```
POST /api/trpc/notifications.markAllAsRead
```

#### Delete Notification
```
POST /api/trpc/notifications.deleteNotification
```

**Input:**
```json
{
  "notificationId": "notif_123"
}
```

---

## Analytics APIs

### User Analytics

#### Get User Analytics
```
GET /api/trpc/analytics.getUserAnalytics?timeRange=month
```

**Parameters:**
- `timeRange` (string): day, week, month, year

**Response:**
```json
{
  "totalSongsStreamed": 150,
  "totalVideosWatched": 25,
  "totalPodcastsListened": 10,
  "totalPointsEarned": 450,
  "averageSessionDuration": 45,
  "topGenres": ["pop", "rock", "hip-hop"],
  "topArtists": ["Artist 1", "Artist 2", "Artist 3"]
}
```

### Payment Analytics

#### Get Payment Analytics
```
GET /api/trpc/paymentAnalytics.getAnalytics?dateRange=30days
```

**Parameters:**
- `dateRange` (string): 7days, 30days, 90days, year

**Response:**
```json
{
  "totalRevenue": 2999.99,
  "totalTransactions": 150,
  "averageOrderValue": 19.99,
  "successRate": 98.5,
  "conversionRate": 12.3,
  "topProducts": [
    {
      "name": "Premium Monthly",
      "revenue": 1500.00,
      "transactions": 75
    }
  ]
}
```

---

## Search APIs

### Web Search

#### Search Content
```
GET /api/trpc/webSearch.search?query=summer+vibes&type=music&limit=20
```

**Parameters:**
- `query` (string): Search query
- `type` (string): music, video, artist, playlist
- `limit` (number): Results limit

**Response:**
```json
{
  "results": [
    {
      "id": "result_123",
      "title": "Summer Vibes",
      "type": "song",
      "artist": "DJ Sunset",
      "url": "https://...",
      "thumbnail": "https://..."
    }
  ],
  "total": 150
}
```

#### Get Trending
```
GET /api/trpc/webSearch.getTrending?category=music&limit=20
```

**Response:**
```json
{
  "trending": [
    {
      "rank": 1,
      "title": "Trending Song",
      "artist": "Artist Name",
      "views": 1000000,
      "trend": "up"
    }
  ]
}
```

---

## Referral APIs

### Referrals

#### Get Referral Code
```
GET /api/trpc/referrals.getReferralCode
```

**Response:**
```json
{
  "code": "FRIEND123",
  "url": "https://musicstream.com/ref/FRIEND123",
  "bonusPoints": 100,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### Get Referral Stats
```
GET /api/trpc/referrals.getReferralStats
```

**Response:**
```json
{
  "totalReferrals": 5,
  "activeReferrals": 3,
  "totalBonusEarned": 500,
  "referrals": [
    {
      "userId": "user_456",
      "username": "referred_user",
      "status": "active",
      "bonusEarned": 100,
      "referredAt": "2024-01-10T00:00:00Z"
    }
  ]
}
```

#### Get Top Referrers
```
GET /api/trpc/referrals.getTopReferrers?limit=10
```

---

## Error Handling

### Error Response Format

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "User not found",
    "details": {
      "field": "userId",
      "reason": "User does not exist"
    }
  }
}
```

### Common Error Codes

| Code | Status | Description |
|------|--------|-------------|
| UNAUTHORIZED | 401 | Missing or invalid authentication |
| FORBIDDEN | 403 | User lacks permission |
| NOT_FOUND | 404 | Resource not found |
| INVALID_INPUT | 400 | Invalid request parameters |
| CONFLICT | 409 | Resource already exists |
| RATE_LIMITED | 429 | Too many requests |
| SERVER_ERROR | 500 | Internal server error |

---

## Rate Limiting

API requests are rate-limited per user:

- **Public endpoints**: 100 requests/minute
- **Protected endpoints**: 300 requests/minute
- **Payment endpoints**: 50 requests/minute

Rate limit headers in response:

```
X-RateLimit-Limit: 300
X-RateLimit-Remaining: 299
X-RateLimit-Reset: 1642252800
```

---

## Best Practices

### 1. Pagination

Always use pagination for list endpoints:

```
GET /api/trpc/social.getFriends?limit=50&offset=0
```

### 2. Caching

Cache responses when appropriate:

```
Cache-Control: public, max-age=300
```

### 3. Error Handling

Always handle errors gracefully:

```javascript
try {
  const response = await api.call('user.getProfile');
} catch (error) {
  console.error(`Error: ${error.code} - ${error.message}`);
}
```

### 4. Batch Operations

Use batch endpoints for multiple operations:

```
POST /api/trpc/batch
```

### 5. Webhooks

Subscribe to important events:

- `payment.completed`
- `subscription.activated`
- `friend.request`
- `group.invite`

### 6. Performance

- Use appropriate query parameters
- Implement client-side caching
- Minimize payload size
- Use compression for large responses

### 7. Security

- Always validate input
- Use HTTPS only
- Rotate tokens regularly
- Never expose sensitive data

---

## API Versioning

Current API version: **v1**

All endpoints use the `/api/trpc/` base path.

---

## Support & Resources

- **API Status**: https://status.musicstream.com
- **Documentation**: https://docs.musicstream.com
- **Support**: support@musicstream.com
- **GitHub**: https://github.com/musicstream/api

---

## Changelog

### v1.0.0 (Current)
- Initial API release
- All core features implemented
- Full documentation available

---

*Last Updated: January 15, 2024*

---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
