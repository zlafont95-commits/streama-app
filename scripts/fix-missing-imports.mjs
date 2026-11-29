#!/usr/bin/env node

/**
 * Fix Missing Imports Script
 * Adds React and tRPC imports to all pages that need them
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');
const pagesDir = path.join(projectRoot, 'client/src/pages');

// Pages that need React and tRPC imports
const pagesToFix = [
  { name: 'ApiKeys', router: 'admin' },
  { name: 'ConnectivityHub', router: 'connectivity' },
  { name: 'ConnectivityRewards', router: 'rewards' },
  { name: 'Home', router: 'dashboard' },
  { name: 'Integrations', router: 'externalIntegrations' },
  { name: 'ListeningActivity', router: 'activity' },
  { name: 'LiveChat', router: 'chat' },
  { name: 'MassInvite', router: 'groups' },
  { name: 'MusicQueue', router: 'queue' },
  { name: 'NotFound', router: 'admin' },
  { name: 'OAuthCallback', router: 'oauth' },
  { name: 'OAuthConnections', router: 'oauth' },
  { name: 'PaymentProducts', router: 'products' },
  { name: 'PlaylistImport', router: 'playlist' },
  { name: 'PushNotifications', router: 'notifications' },
  { name: 'StreamingGroups', router: 'groups' },
  { name: 'VideoChat', router: 'videoCall' },
  { name: 'WatchParty', router: 'watchParty' },
];

function fixImports(content, pageName, routerName) {
  // Check if already has tRPC import
  if (content.includes('import { trpc }')) {
    return { success: true, reason: 'already-imported', content };
  }

  // Check if has React import
  const hasReactImport = /import\s+{[^}]*}\s+from\s+['"]react['"]/.test(content);

  let newContent = content;

  // Add React import if missing
  if (!hasReactImport) {
    // Find first import statement
    const firstImportMatch = content.match(/^import\s+/m);
    if (firstImportMatch) {
      const insertPoint = firstImportMatch.index;
      const reactImport = `import { useState, useEffect } from 'react';\n`;
      newContent = newContent.slice(0, insertPoint) + reactImport + newContent.slice(insertPoint);
    } else {
      // No imports at all, add at the very beginning
      newContent = `import { useState, useEffect } from 'react';\n${newContent}`;
    }
  }

  // Add tRPC import after React import
  const reactImportRegex = /import\s+{[^}]*}\s+from\s+['"]react['"]/;
  const match = newContent.match(reactImportRegex);
  
  if (match) {
    const insertPoint = match.index + match[0].length;
    const trpcImport = `\nimport { trpc } from '@/lib/trpc';`;
    newContent = newContent.slice(0, insertPoint) + trpcImport + newContent.slice(insertPoint);
  }

  return { success: true, reason: 'fixed', content: newContent };
}

function processPage(pageName, routerName) {
  const pageFile = path.join(pagesDir, `${pageName}.tsx`);
  
  if (!fs.existsSync(pageFile)) {
    return { pageName, success: false, reason: 'file-not-found' };
  }

  try {
    const content = fs.readFileSync(pageFile, 'utf8');
    const result = fixImports(content, pageName, routerName);
    
    if (!result.success) {
      return { pageName, success: false, reason: result.reason };
    }

    if (result.reason === 'already-imported') {
      return { pageName, success: true, reason: 'already-imported', skipped: true };
    }

    fs.writeFileSync(pageFile, result.content, 'utf8');
    return { pageName, routerName, success: true, reason: 'fixed' };
  } catch (error) {
    return { pageName, success: false, reason: 'error', error: error.message };
  }
}

function main() {
  console.log('🔧 Fixing Missing Imports in 18 Pages...\n');
  
  const results = {
    fixed: [],
    skipped: [],
    failed: [],
  };

  for (const { name, router } of pagesToFix) {
    const result = processPage(name, router);
    
    if (result.success) {
      if (result.skipped) {
        results.skipped.push(name);
        console.log(`⏭️  ${name} (already has imports)`);
      } else {
        results.fixed.push({ name, router });
        console.log(`✅ ${name} → ${router}`);
      }
    } else {
      results.failed.push({ name, reason: result.reason });
      console.log(`❌ ${name} (${result.reason})`);
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('✅ IMPORT FIXES COMPLETE');
  console.log('='.repeat(60));
  console.log(`\n📈 Results:`);
  console.log(`   ✅ Fixed: ${results.fixed.length} pages`);
  console.log(`   ⏭️  Skipped: ${results.skipped.length} pages`);
  console.log(`   ❌ Failed: ${results.failed.length} pages`);
  console.log(`   📊 Total: ${pagesToFix.length} pages\n`);

  if (results.fixed.length > 0) {
    console.log('📝 Successfully fixed:');
    results.fixed.forEach(({ name, router }) => {
      console.log(`   ✅ ${name} → ${router}`);
    });
  }

  if (results.failed.length > 0) {
    console.log('\n⚠️  Failed fixes:');
    results.failed.forEach(({ name, reason }) => {
      console.log(`   ❌ ${name} (${reason})`);
    });
  }

  console.log('\n📋 Next steps:');
  console.log('   1. Run: pnpm tsc --noEmit');
  console.log('   2. Review TypeScript errors');
  console.log('   3. Run: pnpm test\n');
}

main();
