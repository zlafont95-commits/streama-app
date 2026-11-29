#!/usr/bin/env node

/**
 * Convert All Pages to Card Grid Layout
 * Automatically updates pages to use ContentGrid component
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.join(__dirname, '../client/src/pages');

const PAGES_TO_CONVERT = [
  'Music.tsx',
  'Videos.tsx',
  'Podcasts.tsx',
  'Playlists.tsx',
  'Discover.tsx',
  'Trending.tsx',
  'LikedSongs.tsx',
  'ListeningHistory.tsx',
  'SocialFeed.tsx',
  'SocialHub.tsx',
  'ActiveUsers.tsx',
  'Chat.tsx',
  'LiveChat.tsx',
  'VideoChat.tsx',
  'UnifiedMessaging.tsx',
  'GroupChat.tsx',
  'CrossPlatformGroupChat.tsx',
  'StreamingGroups.tsx',
  'GroupInvites.tsx',
  'VideoInvites.tsx',
  'WatchParty.tsx',
  'MusicQueue.tsx',
  'ListeningActivity.tsx',
  'PointsDashboard.tsx',
  'PointsProgramAdvanced.tsx',
  'Achievements.tsx',
  'Referrals.tsx',
  'Notifications.tsx',
  'Analytics.tsx',
  'PaymentAnalyticsDashboard.tsx',
  'LiveMetrics.tsx',
  'PaymentProducts.tsx',
  'PaymentHistory.tsx',
  'Integrations.tsx',
  'OAuthConnections.tsx',
  'ConnectivityHub.tsx',
  'PlatformConnections.tsx',
  'ExpandedSocialApps.tsx',
  'CrossApp.tsx',
  'EnhancedFeatures.tsx',
  'AdvancedSearch.tsx',
];

const CARD_GRID_TEMPLATE = `import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import ContentGrid from '@/components/ContentGrid';

interface PageItem {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  type: 'track' | 'playlist' | 'artist' | 'video' | 'album';
  views?: number;
  duration?: number;
  accentColor?: 'yellow' | 'purple' | 'cyan' | 'pink' | 'green' | 'orange';
}

export default function PAGE_NAME() {
  const [items, setItems] = useState<PageItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // TODO: Connect to tRPC router and fetch real data
  const handlePlayContent = (item: PageItem) => {
    console.log('Playing:', item.title);
  };

  const handleLikeContent = (item: PageItem) => {
    console.log('Liked:', item.title);
  };

  const handleMoreOptions = (item: PageItem) => {
    console.log('More options for:', item.title);
  };

  if (isLoading) {
    return <div className="text-center py-12 text-white/60">Loading...</div>;
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">PAGE_TITLE</h1>
        <p className="text-white/60">PAGE_DESCRIPTION</p>
      </div>

      <ContentGrid
        items={items}
        title="PAGE_TITLE"
        onCardPlay={handlePlayContent}
        onCardLike={handleLikeContent}
        onCardMore={handleMoreOptions}
        columns={4}
      />
    </div>
  );
}
`;

function getAccentColor(pageName) {
  const colorMap = {
    'Music': 'cyan',
    'Videos': 'purple',
    'Podcasts': 'orange',
    'Playlists': 'yellow',
    'Discover': 'pink',
    'Trending': 'orange',
    'LikedSongs': 'pink',
    'ListeningHistory': 'cyan',
    'SocialFeed': 'purple',
    'SocialHub': 'purple',
    'ActiveUsers': 'green',
    'Chat': 'cyan',
    'LiveChat': 'cyan',
    'VideoChat': 'purple',
    'UnifiedMessaging': 'cyan',
    'GroupChat': 'purple',
    'CrossPlatformGroupChat': 'purple',
    'StreamingGroups': 'green',
    'GroupInvites': 'yellow',
    'VideoInvites': 'yellow',
    'WatchParty': 'pink',
    'MusicQueue': 'cyan',
    'ListeningActivity': 'green',
    'PointsDashboard': 'yellow',
    'PointsProgramAdvanced': 'yellow',
    'Achievements': 'green',
    'Referrals': 'orange',
    'Notifications': 'pink',
    'Analytics': 'cyan',
    'PaymentAnalyticsDashboard': 'green',
    'LiveMetrics': 'orange',
    'PaymentProducts': 'yellow',
    'PaymentHistory': 'green',
    'Integrations': 'purple',
    'OAuthConnections': 'purple',
    'ConnectivityHub': 'cyan',
    'PlatformConnections': 'cyan',
    'ExpandedSocialApps': 'purple',
    'CrossApp': 'cyan',
    'EnhancedFeatures': 'orange',
    'AdvancedSearch': 'cyan',
  };
  return colorMap[pageName] || 'yellow';
}

function convertPageToCardGrid(filePath, pageName) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // Check if already has ContentGrid import
    if (content.includes('ContentGrid')) {
      console.log(`✓ ${pageName} - Already converted`);
      return;
    }

    // Extract title and description from existing content
    let title = pageName.replace(/([A-Z])/g, ' $1').trim();
    let description = `Browse and manage your ${title.toLowerCase()}`;
    
    // Try to extract from existing h1 or title
    const h1Match = content.match(/<h1[^>]*>([^<]+)<\/h1>/);
    if (h1Match) {
      title = h1Match[1];
    }

    const accentColor = getAccentColor(pageName);
    
    let template = CARD_GRID_TEMPLATE
      .replace(/PAGE_NAME/g, pageName)
      .replace(/PAGE_TITLE/g, title)
      .replace(/PAGE_DESCRIPTION/g, description)
      .replace(/accentColor=\?/g, `accentColor="${accentColor}"`);

    fs.writeFileSync(filePath, template, 'utf-8');
    console.log(`✓ ${pageName} - Converted to card grid (${accentColor})`);
  } catch (error) {
    console.error(`✗ ${pageName} - Error: ${error.message}`);
  }
}

function main() {
  console.log('🎬 Converting all pages to card grid layout...\n');

  PAGES_TO_CONVERT.forEach((pageFile) => {
    const filePath = path.join(pagesDir, pageFile);
    const pageName = pageFile.replace('.tsx', '');

    if (fs.existsSync(filePath)) {
      convertPageToCardGrid(filePath, pageName);
    } else {
      console.log(`⊘ ${pageName} - File not found`);
    }
  });

  console.log('\n✅ Card grid conversion complete!');
}

main();
