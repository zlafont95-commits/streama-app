#!/usr/bin/env node

/**
 * Remove Duplicate Imports Script
 * Removes duplicate React and useState/useEffect imports
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');
const pagesDir = path.join(projectRoot, 'client/src/pages');

// Pages with known duplicate imports
const pagesToFix = [
  'ApiKeys.tsx',
  'ConnectivityRewards.tsx',
  'Home.tsx',
  'Integrations.tsx',
  'ListeningActivity.tsx',
  'LiveChat.tsx',
  'MassInvite.tsx',
  'MusicQueue.tsx',
  'NotFound.tsx',
  'OAuthCallback.tsx',
  'OAuthConnections.tsx',
  'PaymentProducts.tsx',
  'PlaylistImport.tsx',
  'PushNotifications.tsx',
  'StreamingGroups.tsx',
  'VideoChat.tsx',
  'WatchParty.tsx',
];

function removeDuplicateImports(content) {
  // Find all React import lines
  const lines = content.split('\n');
  const reactImportLines = [];
  
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('import') && lines[i].includes('from') && lines[i].includes("'react'")) {
      reactImportLines.push(i);
    }
  }

  // If there are duplicate React imports, keep only the first one
  if (reactImportLines.length > 1) {
    // Remove duplicates from the end
    for (let i = reactImportLines.length - 1; i > 0; i--) {
      lines.splice(reactImportLines[i], 1);
    }
  }

  return lines.join('\n');
}

function processPage(filename) {
  const pageFile = path.join(pagesDir, filename);
  
  if (!fs.existsSync(pageFile)) {
    return { filename, success: false, reason: 'file-not-found' };
  }

  try {
    let content = fs.readFileSync(pageFile, 'utf8');
    const originalContent = content;
    
    content = removeDuplicateImports(content);
    
    if (content === originalContent) {
      return { filename, success: true, reason: 'no-duplicates' };
    }

    fs.writeFileSync(pageFile, content, 'utf8');
    return { filename, success: true, reason: 'fixed' };
  } catch (error) {
    return { filename, success: false, reason: 'error', error: error.message };
  }
}

function main() {
  console.log('🧹 Removing Duplicate Imports...\n');
  
  const results = {
    fixed: [],
    noDuplicates: [],
    failed: [],
  };

  for (const filename of pagesToFix) {
    const result = processPage(filename);
    
    if (result.success) {
      if (result.reason === 'no-duplicates') {
        results.noDuplicates.push(filename);
        console.log(`✅ ${filename} (no duplicates)`);
      } else {
        results.fixed.push(filename);
        console.log(`🧹 ${filename} (fixed)`);
      }
    } else {
      results.failed.push({ filename, reason: result.reason });
      console.log(`❌ ${filename} (${result.reason})`);
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('✅ CLEANUP COMPLETE');
  console.log('='.repeat(60));
  console.log(`\n📈 Results:`);
  console.log(`   🧹 Fixed: ${results.fixed.length} files`);
  console.log(`   ✅ Clean: ${results.noDuplicates.length} files`);
  console.log(`   ❌ Failed: ${results.failed.length} files\n`);

  if (results.fixed.length > 0) {
    console.log('🧹 Fixed duplicates in:');
    results.fixed.forEach(filename => {
      console.log(`   - ${filename}`);
    });
  }

  console.log('\n📋 Next: Run pnpm tsc --noEmit to check remaining errors\n');
}

main();
