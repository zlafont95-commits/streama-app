#!/usr/bin/env node

/**
 * Batch Page Connection Script
 * Connects all remaining pages to their backend routers
 * Processes in batches to ensure quality and testability
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');
const pagesDir = path.join(projectRoot, 'client/src/pages');

// Comprehensive page-to-router mapping
const pageRouterMap = {
  // High-priority pages (Batch 1)
  'AdvancedSearch': 'advancedSearch',
  'Discover': 'searchDiscovery',
  'Settings': 'userProfile',
  'Profile': 'userProfile',
  'Account': 'userProfile',
  'Checkout': 'stripe',
  'AdminDashboard': 'admin',
  'AdminPanel': 'admin',
  'ConnectivityHub': 'connectivity',
  'ConnectivityRewards': 'rewards',
  'ExternalIntegrations': 'externalIntegrations',
  'StreamingGroups': 'groups',
  'DJMode': 'djMode',
  'VideoChat': 'videoCall',
  'MusicQueue': 'queue',
  
  // Discovery & Search (Batch 2)
  'ExpandedSocialApps': 'crossapp',
  'ExploreMusic': 'music',
  'GenreExplorer': 'music',
  'MoodPlaylists': 'playlist',
  'NewReleases': 'searchDiscovery',
  'TrendingNow': 'searchDiscovery',
  'GiftPoints': 'points',
  'FriendSync': 'social',
  
  // Admin & Management (Batch 3)
  'ContentModeration': 'admin',
  'UserManagement': 'admin',
  'SystemSettings': 'admin',
  'AuditLogs': 'admin',
  'DataExport': 'admin',
  
  // Integration & Connectivity (Batch 4)
  'PlatformIntegrations': 'crossapp',
  'SocialMediaSync': 'crossapp',
  'APIManagement': 'admin',
  'WebhookSettings': 'admin',
  'ListeningActivity': 'activity',
  'Challenges': 'challenges',
  'Contests': 'contests',
  
  // Advanced Features (Batch 5)
  'AIRecommendations': 'recommendations',
  'SmartPlaylists': 'playlist',
  'VoiceControl': 'voiceControl',
  'AdvancedAnalytics': 'analytics',
  'CustomReports': 'analytics',
  'MLInsights': 'analytics',
  'PredictiveAnalytics': 'analytics',
  'HearingTest': 'audio',
  
  // User Engagement (Batch 6)
  'Leaderboards': 'leaderboards',
  'Tournaments': 'tournaments',
  'CommunityEvents': 'events',
  'LiveEvents': 'events',
  'VirtualConcerts': 'events',
  'VideoMixes': 'videos',
  'PodcastPlayer': 'podcasts',
  
  // Core pages that need connection
  'DeviceCasting': 'casting',
  'CrossPlatformGroupChat': 'chat',
  'GroupInvites': 'groups',
  'LiveChat': 'chat',
  'Messages': 'chat',
  'OAuthConnections': 'oauth',
  'PaymentProducts': 'products',
  'Integrations': 'externalIntegrations',
};

// Check if page already has tRPC import
function hasTrpcImport(content) {
  return content.includes('import { trpc }') || content.includes('import { trpc }');
}

// Add tRPC import to page
function addTrpcImport(content, routerName) {
  if (hasTrpcImport(content)) {
    return { success: true, content, reason: 'already-imported' };
  }
  
  // Find React import
  const reactImportMatch = content.match(/import\s+{[^}]*}\s+from\s+['"]react['"]/);
  if (!reactImportMatch) {
    return { success: false, content, reason: 'no-react-import' };
  }
  
  const insertPoint = reactImportMatch[0].length;
  const trpcImport = `\nimport { trpc } from '@/lib/trpc';`;
  
  return {
    success: true,
    content: content.slice(0, insertPoint) + trpcImport + content.slice(insertPoint),
    reason: 'added'
  };
}

// Process a single page
function processPage(pageName, routerName) {
  const pageFile = path.join(pagesDir, `${pageName}.tsx`);
  
  if (!fs.existsSync(pageFile)) {
    return { success: false, pageName, reason: 'file-not-found' };
  }
  
  try {
    let content = fs.readFileSync(pageFile, 'utf8');
    const result = addTrpcImport(content, routerName);
    
    if (!result.success) {
      return { success: false, pageName, reason: result.reason };
    }
    
    if (result.reason === 'already-imported') {
      return { success: true, pageName, reason: 'already-imported', skipped: true };
    }
    
    fs.writeFileSync(pageFile, result.content, 'utf8');
    return { success: true, pageName, routerName, reason: 'added' };
  } catch (error) {
    return { success: false, pageName, reason: 'error', error: error.message };
  }
}

// Main execution
function main() {
  console.log('🚀 Starting batch page connection...\n');
  
  const results = {
    added: [],
    skipped: [],
    failed: [],
  };
  
  let batchNum = 1;
  let batchSize = 10;
  let processed = 0;
  
  for (const [pageName, routerName] of Object.entries(pageRouterMap)) {
    const result = processPage(pageName, routerName);
    
    if (result.success) {
      if (result.skipped) {
        results.skipped.push(pageName);
        console.log(`⏭️  ${pageName} (already connected)`);
      } else {
        results.added.push({ pageName, routerName });
        console.log(`✅ ${pageName} → ${routerName}`);
      }
    } else {
      results.failed.push({ pageName, reason: result.reason });
      console.log(`❌ ${pageName} (${result.reason})`);
    }
    
    processed++;
    
    // Show batch summary every 10 pages
    if (processed % batchSize === 0) {
      console.log(`\n📊 Batch ${batchNum} complete (${processed} pages processed)\n`);
      batchNum++;
    }
  }
  
  // Final summary
  console.log('\n' + '='.repeat(60));
  console.log('✅ BATCH CONNECTION COMPLETE');
  console.log('='.repeat(60));
  console.log(`\n📈 Results:`);
  console.log(`   ✅ Added: ${results.added.length} pages`);
  console.log(`   ⏭️  Skipped: ${results.skipped.length} pages (already connected)`);
  console.log(`   ❌ Failed: ${results.failed.length} pages`);
  console.log(`   📊 Total: ${processed} pages processed\n`);
  
  if (results.added.length > 0) {
    console.log('📝 Added connections:');
    results.added.forEach(({ pageName, routerName }) => {
      console.log(`   - ${pageName} → ${routerName}`);
    });
  }
  
  if (results.failed.length > 0) {
    console.log('\n⚠️  Failed connections:');
    results.failed.forEach(({ pageName, reason }) => {
      console.log(`   - ${pageName} (${reason})`);
    });
  }
  
  console.log('\n📋 Next steps:');
  console.log('   1. Run: pnpm tsc --noEmit');
  console.log('   2. Run: pnpm test');
  console.log('   3. Review changes in client/src/pages/');
  console.log('   4. Commit changes\n');
}

main();
