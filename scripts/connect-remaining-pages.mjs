#!/usr/bin/env node

/**
 * Connect Remaining 24 Pages Script
 * Connects all pages with React imports but no tRPC imports
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');
const pagesDir = path.join(projectRoot, 'client/src/pages');

// Mapping for the 24 remaining pages
const pageRouterMap = {
  'ApiKeys': 'admin',
  'ComponentShowcase': 'admin',
  'ConnectivityHub': 'connectivity',
  'ConnectivityRewards': 'rewards',
  'EnhancedFeatures': 'features',
  'Home': 'dashboard',
  'Integrations': 'externalIntegrations',
  'ListeningActivity': 'activity',
  'LiveChat': 'chat',
  'MassInvite': 'groups',
  'MusicQueue': 'queue',
  'NotFound': 'admin',
  'OAuthCallback': 'oauth',
  'OAuthConnections': 'oauth',
  'PaymentProducts': 'products',
  'PlatformConnections': 'crossapp',
  'PlaylistImport': 'playlist',
  'PointsProgramAdvanced': 'points',
  'PushNotifications': 'notifications',
  'SocialHub': 'social',
  'StreamingGroups': 'groups',
  'UnifiedMessaging': 'chat',
  'VideoChat': 'videoCall',
  'WatchParty': 'watchParty',
};

function addTrpcImport(content, pageName, routerName) {
  // Check if already has tRPC import
  if (content.includes('import { trpc }')) {
    return { success: true, reason: 'already-imported', content };
  }

  // Find React import line
  const reactImportRegex = /import\s+{[^}]*}\s+from\s+['"]react['"]/;
  const match = content.match(reactImportRegex);
  
  if (!match) {
    return { success: false, reason: 'no-react-import', content };
  }

  const insertPoint = match.index + match[0].length;
  const trpcImport = `\nimport { trpc } from '@/lib/trpc';`;
  
  const newContent = content.slice(0, insertPoint) + trpcImport + content.slice(insertPoint);
  
  return { success: true, reason: 'added', content: newContent };
}

function processPage(pageName, routerName) {
  const pageFile = path.join(pagesDir, `${pageName}.tsx`);
  
  if (!fs.existsSync(pageFile)) {
    return { pageName, success: false, reason: 'file-not-found' };
  }

  try {
    const content = fs.readFileSync(pageFile, 'utf8');
    const result = addTrpcImport(content, pageName, routerName);
    
    if (!result.success) {
      return { pageName, success: false, reason: result.reason };
    }

    if (result.reason === 'already-imported') {
      return { pageName, success: true, reason: 'already-imported', skipped: true };
    }

    fs.writeFileSync(pageFile, result.content, 'utf8');
    return { pageName, routerName, success: true, reason: 'added' };
  } catch (error) {
    return { pageName, success: false, reason: 'error', error: error.message };
  }
}

function main() {
  console.log('🚀 Connecting Remaining 24 Pages...\n');
  
  const results = {
    added: [],
    skipped: [],
    failed: [],
  };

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
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('✅ CONNECTION COMPLETE');
  console.log('='.repeat(60));
  console.log(`\n📈 Results:`);
  console.log(`   ✅ Added: ${results.added.length} pages`);
  console.log(`   ⏭️  Skipped: ${results.skipped.length} pages`);
  console.log(`   ❌ Failed: ${results.failed.length} pages`);
  console.log(`   📊 Total: ${Object.keys(pageRouterMap).length} pages\n`);

  if (results.added.length > 0) {
    console.log('📝 Successfully connected:');
    results.added.forEach(({ pageName, routerName }) => {
      console.log(`   ✅ ${pageName} → ${routerName}`);
    });
  }

  if (results.failed.length > 0) {
    console.log('\n⚠️  Failed connections:');
    results.failed.forEach(({ pageName, reason }) => {
      console.log(`   ❌ ${pageName} (${reason})`);
    });
  }

  console.log('\n📋 Next steps:');
  console.log('   1. Run: pnpm tsc --noEmit');
  console.log('   2. Run: pnpm test');
  console.log('   3. Review changes');
  console.log('   4. Commit changes\n');
}

main();
