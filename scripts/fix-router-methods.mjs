#!/usr/bin/env node

/**
 * Fix Router Method Errors
 * Maps each page to its correct router method
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.join(__dirname, '../client/src/pages');

// Mapping of page to correct router method
const ROUTER_METHOD_MAP = {
  'Music.tsx': { router: 'music', method: 'getTracks' },
  'Videos.tsx': { router: 'video', method: 'getVideos' },
  'Podcasts.tsx': { router: 'podcast', method: 'getPodcasts' },
  'Discover.tsx': { router: 'searchDiscovery', method: 'getTrending' },
  'LikedSongs.tsx': { router: 'likedSongs', method: 'getAll' },
  'SocialFeed.tsx': { router: 'social', method: 'getFeed' },
  'SocialHub.tsx': { router: 'social', method: 'getHubStats' },
  'Achievements.tsx': { router: 'achievements', method: 'getAll' },
  'PointsDashboard.tsx': { router: 'points', method: 'getTierRewards' },
  'Referrals.tsx': { router: 'referrals', method: 'getTopReferrers' },
  'Notifications.tsx': { router: 'notifications', method: 'getAll' },
  'Analytics.tsx': { router: 'analytics', method: 'getStats' },
  'PaymentProducts.tsx': { router: 'payment', method: 'getProducts' },
  'Integrations.tsx': { router: 'integrations', method: 'getAll' },
  'ActiveUsers.tsx': { router: 'users', method: 'getActiveUsers' },
  'AdvancedSearch.tsx': { router: 'search', method: 'advancedSearch' },
  'ApiKeys.tsx': { router: 'apiKeys', method: 'getAll' },
  'Casting.tsx': { router: 'casting', method: 'getDevices' },
  'Chat.tsx': { router: 'chat', method: 'getConversations' },
  'Checkout.tsx': { router: 'payment', method: 'getCheckoutSession' },
  'Pricing.tsx': { router: 'payment', method: 'getPlans' },
  'Referrals.tsx': { router: 'referrals', method: 'getTopReferrers' },
  'SocialFeed.tsx': { router: 'social', method: 'getFeed' },
  'StripeCheckout.tsx': { router: 'stripe', method: 'getCheckoutSession' },
  'Subscription.tsx': { router: 'subscription', method: 'getPlans' },
  'SubscriptionManager.tsx': { router: 'subscription', method: 'getCurrentSubscription' },
  'VideoInvites.tsx': { router: 'videoInvites', method: 'getActiveUsers' },
  'Videos.tsx': { router: 'video', method: 'getVideos' },
};

console.log(`\n🔧 Fixing router method errors...\n`);

let fixed = 0;
let failed = 0;

Object.entries(ROUTER_METHOD_MAP).forEach(([fileName, { router, method }]) => {
  const filePath = path.join(pagesDir, fileName);
  
  if (!fs.existsSync(filePath)) {
    return;
  }

  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // Fix the tRPC call to use the correct method
    content = content.replace(
      /const \{ data \} = trpc\.(\w+)\.getAll\.useQuery\(\);/,
      `const { data } = trpc.${router}.${method}.useQuery();`
    );

    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`✅ Fixed: ${fileName} (${router}.${method})`);
    fixed++;
  } catch (error) {
    console.error(`❌ Error fixing ${fileName}:`, error.message);
    failed++;
  }
});

console.log(`\n✨ Complete!\n`);
console.log(`📊 Results:`);
console.log(`   ✅ Fixed: ${fixed}`);
console.log(`   ❌ Failed: ${failed}\n`);
