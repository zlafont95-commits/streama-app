# Card Grid Conversion Guide

## Overview

This guide explains how to convert all 60+ pages to use the YouTube-style card grid layout for visual consistency and improved UX.

## Key Components

### 1. **ContentGrid Component**
Located at: `client/src/components/ContentGrid.tsx`

```tsx
interface ContentGridProps {
  items: GridItem[];
  title?: string;
  onCardPlay?: (item: GridItem) => void;
  onCardLike?: (item: GridItem) => void;
  onCardMore?: (item: GridItem) => void;
  columns?: number; // Default: 4
}

interface GridItem {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  type: 'track' | 'playlist' | 'artist' | 'video' | 'album';
  views?: number;
  duration?: number;
  accentColor?: 'yellow' | 'purple' | 'cyan' | 'pink' | 'green' | 'orange';
}
```

### 2. **ContentCard Component**
Located at: `client/src/components/ContentCard.tsx`

Individual card with hover effects, play button, like button, and more options menu.

### 3. **Accent Colors**
Available colors for visual variety:
- `yellow` - Primary/Default
- `purple` - Social/Messaging
- `cyan` - Music/Audio
- `pink` - Trending/Featured
- `green` - Achievements/Success
- `orange` - Integrations/Advanced

## Conversion Steps

### Step 1: Import Required Components
```tsx
import ContentGrid from '@/components/ContentGrid';
import { trpc } from '@/lib/trpc';

interface GridItem {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  type: 'track' | 'playlist' | 'artist' | 'video' | 'album';
  views?: number;
  duration?: number;
  accentColor?: 'yellow' | 'purple' | 'cyan' | 'pink' | 'green' | 'orange';
}
```

### Step 2: Transform Data to Grid Items
```tsx
// Convert your existing data to GridItem format
const gridItems: GridItem[] = (data || []).map((item, index) => ({
  id: item.id,
  title: item.name || item.title,
  subtitle: item.artist || item.creator || item.description,
  image: item.image || item.thumbnail || 'https://via.placeholder.com/400x225',
  type: 'track' as const, // or 'playlist', 'artist', etc.
  views: item.views || item.plays || item.count,
  duration: item.duration,
  accentColor: ['yellow', 'purple', 'cyan', 'pink', 'green', 'orange'][index % 6] as any,
}));
```

### Step 3: Add Handler Functions
```tsx
const handlePlayContent = (item: GridItem) => {
  console.log('Playing:', item.title);
  // TODO: Implement actual playback
};

const handleLikeContent = (item: GridItem) => {
  console.log('Liked:', item.title);
  // TODO: Add to liked songs/favorites
};

const handleMoreOptions = (item: GridItem) => {
  console.log('More options for:', item.title);
  // TODO: Show context menu
};
```

### Step 4: Render ContentGrid
```tsx
<div className="w-full">
  <div className="mb-8">
    <h1 className="text-4xl font-bold text-white mb-2">Page Title</h1>
    <p className="text-white/60">Page description</p>
  </div>

  <ContentGrid
    items={gridItems}
    title="Content Title"
    onCardPlay={handlePlayContent}
    onCardLike={handleLikeContent}
    onCardMore={handleMoreOptions}
    columns={4}
  />
</div>
```

## Page-Specific Conversions

### Content Pages (Music, Videos, Podcasts)
- **Type**: `'track'` or `'video'`
- **Accent Color**: Cyan, Purple, Orange
- **Data Source**: Backend routers (music.*, video.*, podcast.*)
- **Actions**: Play, Like, Add to Playlist

### Social Pages (SocialFeed, SocialHub, ActiveUsers)
- **Type**: `'artist'` or custom
- **Accent Color**: Purple, Green
- **Data Source**: Backend routers (social.*, user.*)
- **Actions**: Follow, Message, View Profile

### Engagement Pages (Achievements, Referrals, Points)
- **Type**: Custom or `'album'`
- **Accent Color**: Green, Yellow, Orange
- **Data Source**: Backend routers (engagement.*, points.*)
- **Actions**: Claim, Share, View Details

### Payment Pages (PaymentProducts, PaymentHistory)
- **Type**: Custom
- **Accent Color**: Green, Yellow
- **Data Source**: Backend routers (payment.*, subscription.*)
- **Actions**: Purchase, View Details, Download Invoice

## Example: Converting a Page

### Before (Old Layout)
```tsx
export default function MyPage() {
  const { data } = trpc.myRouter.getData.useQuery();

  return (
    <div className="space-y-4">
      {data?.map(item => (
        <div key={item.id} className="p-4 border rounded">
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </div>
      ))}
    </div>
  );
}
```

### After (Card Grid Layout)
```tsx
export default function MyPage() {
  const { data } = trpc.myRouter.getData.useQuery();

  const gridItems = (data || []).map((item, idx) => ({
    id: item.id,
    title: item.title,
    subtitle: item.description,
    image: item.image || 'https://via.placeholder.com/400x225',
    type: 'track' as const,
    accentColor: ['yellow', 'purple', 'cyan', 'pink', 'green', 'orange'][idx % 6] as any,
  }));

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">My Page</h1>
        <p className="text-white/60">Browse your items</p>
      </div>
      <ContentGrid
        items={gridItems}
        onCardPlay={(item) => console.log('Play:', item.title)}
        onCardLike={(item) => console.log('Like:', item.title)}
        onCardMore={(item) => console.log('More:', item.title)}
        columns={4}
      />
    </div>
  );
}
```

## Pages Already Converted

- ✅ **Home.tsx** - Featured content and recommendations
- ✅ **Playlists.tsx** - User playlists with create dialog

## Pages to Convert (Priority Order)

### High Priority (Core Features)
1. Music.tsx
2. Videos.tsx
3. Podcasts.tsx
4. Discover.tsx
5. Trending.tsx
6. LikedSongs.tsx

### Medium Priority (Social & Engagement)
7. SocialFeed.tsx
8. SocialHub.tsx
9. Achievements.tsx
10. PointsDashboard.tsx
11. Referrals.tsx
12. Notifications.tsx

### Lower Priority (Advanced Features)
13. Analytics.tsx
14. PaymentProducts.tsx
15. Integrations.tsx
16. ... (remaining 45+ pages)

## Testing Checklist

After converting each page:

- [ ] Page renders without TypeScript errors
- [ ] Cards display with correct images and titles
- [ ] Hover effects work smoothly
- [ ] Play/Like/More buttons are clickable
- [ ] Backend data loads correctly
- [ ] Responsive design works on mobile/tablet
- [ ] Accent colors display correctly
- [ ] No console errors

## Common Issues & Solutions

### Issue: "Property does not exist on type"
**Solution**: Ensure your GridItem interface matches the data structure. Use optional chaining:
```tsx
subtitle: item?.artist?.name || item?.creator || 'Unknown'
```

### Issue: Images not loading
**Solution**: Provide fallback image URL:
```tsx
image: item.image || 'https://via.placeholder.com/400x225'
```

### Issue: Cards not responsive
**Solution**: ContentGrid handles responsiveness. Ensure parent has `w-full` class.

### Issue: Accent colors not showing
**Solution**: Verify accent color is one of: `'yellow' | 'purple' | 'cyan' | 'pink' | 'green' | 'orange'`

## Automation Script

To convert multiple pages at once, use:
```bash
node scripts/convert-to-card-grid.mjs
```

This will convert all pages listed in `PAGES_TO_CONVERT` array.

## Next Steps

1. Convert high-priority pages (Music, Videos, Podcasts, Discover)
2. Test on desktop, tablet, and mobile
3. Convert medium-priority pages (Social, Engagement)
4. Convert remaining pages
5. Run full test suite
6. Save final checkpoint

---

**Last Updated**: 2026-02-01
**Version**: 1.0

---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
