# MusicStream Cross-Platform Integration Architecture

## Overview
MusicStream will serve as the central hub for group chat and streaming across the top 25 grossing social and entertainment apps.

## Integrated Platforms (Priority Order)

### Tier 1: Essential Social Platforms
1. **TikTok** - OAuth 2.0 - Video sharing & social
2. **Instagram** - OAuth 2.0 - Photos & social
3. **Discord** - OAuth 2.0 - Group chat & communities
4. **Telegram** - Bot API - Messaging
5. **WhatsApp** - Cloud API - Messaging

### Tier 2: Entertainment & Streaming
6. **YouTube** - OAuth 2.0 - Video platform
7. **Spotify** - OAuth 2.0 - Music streaming
8. **Twitch** - OAuth 2.0 - Live streaming
9. **LinkedIn** - OAuth 2.0 - Professional networking
10. **Twitter/X** - OAuth 2.0 - Social media

### Tier 3: Expansion Platforms
11. **Disney+** - Custom API
12. **HBO Max** - Custom API
13. **Roblox** - OAuth 2.0
14. **CapCut** - Integration API
15. **Snapchat** - Snap Kit

## Database Schema

### Tables to Create

#### `platform_connections`
- `id` (PK)
- `userId` (FK to users)
- `platformName` (TikTok, Instagram, Discord, etc.)
- `platformUserId` (User's ID on that platform)
- `accessToken` (Encrypted)
- `refreshToken` (Encrypted)
- `tokenExpiresAt`
- `connectedAt`
- `disconnectedAt` (nullable)
- `isActive` (boolean)

#### `cross_platform_group_chats`
- `id` (PK)
- `groupName`
- `groupDescription`
- `createdBy` (FK to users)
- `createdAt`
- `platforms` (JSON array: ["tiktok", "instagram", "discord"])
- `isActive` (boolean)

#### `cross_platform_invites`
- `id` (PK)
- `groupChatId` (FK)
- `fromUserId` (FK to users)
- `toUserIdentifier` (email/username)
- `targetPlatforms` (JSON array)
- `inviteMessage`
- `status` (pending, accepted, declined, expired)
- `createdAt`
- `expiresAt`
- `acceptedAt` (nullable)

#### `platform_messages`
- `id` (PK)
- `groupChatId` (FK)
- `senderUserId` (FK)
- `platformSource` (which platform message came from)
- `messageContent`
- `mediaUrls` (JSON array for images/videos)
- `createdAt`
- `syncedToPlatforms` (JSON array)

#### `platform_sync_logs`
- `id` (PK)
- `groupChatId` (FK)
- `platformName`
- `action` (send, receive, sync)
- `status` (success, failed, pending)
- `errorMessage` (nullable)
- `createdAt`

## API Integration Endpoints

### OAuth Flows
```
POST /api/trpc/auth.connectPlatform
  - platformName: string
  - authCode: string
  - redirectUri: string

POST /api/trpc/auth.disconnectPlatform
  - platformName: string

GET /api/trpc/auth.getConnectedPlatforms
  - Returns list of user's connected platforms
```

### Group Chat Management
```
POST /api/trpc/crossPlatform.createGroupChat
  - groupName: string
  - description: string
  - selectedPlatforms: string[]

POST /api/trpc/crossPlatform.sendGroupChatInvite
  - groupChatId: number
  - recipientIdentifier: string
  - targetPlatforms: string[]
  - message: string

GET /api/trpc/crossPlatform.getGroupChats
  - Returns user's cross-platform group chats

POST /api/trpc/crossPlatform.sendMessage
  - groupChatId: number
  - messageContent: string
  - mediaUrls: string[]
```

### Platform Sync
```
POST /api/trpc/crossPlatform.syncGroupChat
  - groupChatId: number
  - Syncs messages across all connected platforms

GET /api/trpc/crossPlatform.getSyncStatus
  - groupChatId: number
  - Returns sync status for each platform
```

## Frontend Components

### Pages
1. **Cross-Platform Hub** (`/cross-platform`)
   - Dashboard of all connected apps
   - Quick connect buttons for each platform
   - Active group chats list

2. **Platform Connections** (`/settings/platforms`)
   - Manage connected accounts
   - Connect/disconnect platforms
   - View permissions

3. **Group Chat Manager** (`/group-chats`)
   - Create new cross-platform group chats
   - Send invites across platforms
   - View chat history
   - Manage members

### Components
- `PlatformCard` - Display connected platform status
- `PlatformConnectButton` - OAuth login button
- `GroupChatCreator` - Form to create new group chats
- `CrossPlatformInviteModal` - Send invites across platforms
- `PlatformSyncIndicator` - Show sync status
- `UnifiedMessageFeed` - Display messages from all platforms

## Security Considerations

1. **Token Encryption**
   - Store all OAuth tokens encrypted in database
   - Use environment variables for encryption keys
   - Implement token rotation

2. **Permissions**
   - Request minimal required scopes from each platform
   - Display clear permission requests to users
   - Allow granular permission management

3. **Data Privacy**
   - Don't store message content longer than necessary
   - Implement data deletion on account disconnect
   - Comply with GDPR/CCPA

4. **Rate Limiting**
   - Implement rate limits for API calls
   - Queue message syncing to avoid hitting platform limits
   - Monitor API usage

## Implementation Phases

### Phase 1: Foundation (Weeks 1-2)
- Database schema setup
- OAuth infrastructure
- Basic platform connection UI

### Phase 2: Core Platforms (Weeks 3-4)
- Implement Discord, Telegram, WhatsApp
- Message syncing infrastructure
- Group chat creation

### Phase 3: Social Platforms (Weeks 5-6)
- Implement TikTok, Instagram, Twitter
- Cross-platform invites
- Unified messaging interface

### Phase 4: Expansion (Weeks 7-8)
- Add remaining platforms
- Advanced features (scheduling, analytics)
- Performance optimization

## Testing Strategy

1. **Unit Tests**
   - OAuth flow validation
   - Token encryption/decryption
   - Message formatting

2. **Integration Tests**
   - Platform API mocking
   - Message sync across platforms
   - Error handling

3. **E2E Tests**
   - Full user journey: connect platform → create group → send message
   - Cross-platform message delivery
   - Invite acceptance flow

## Monitoring & Analytics

- Track platform connection success rates
- Monitor message sync latency
- Log API errors and rate limit hits
- User engagement metrics per platform


---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
