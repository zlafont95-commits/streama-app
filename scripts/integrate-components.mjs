#!/usr/bin/env node

/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Integration Script
 * Adds LoadingSkeleton and Pagination components to feature pages
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.join(__dirname, '../client/src/pages');

// Pages that should have LoadingSkeleton and Pagination
const pagesToUpdate = [
  'Achievements.tsx',
  'ActiveUsers.tsx',
  'Analytics.tsx',
  'Chat.tsx',
  'Discover.tsx',
  'FriendSync.tsx',
  'GiftPoints.tsx',
  'GroupChat.tsx',
  'History.tsx',
  'LikedSongs.tsx',
  'ListeningActivity.tsx',
  'ListeningHistory.tsx',
  'LiveChat.tsx',
  'Messages.tsx',
  'Notifications.tsx',
  'PaymentHistory.tsx',
  'Playlists.tsx',
  'Podcasts.tsx',
  'PointsDashboard.tsx',
  'Referrals.tsx',
  'SocialFeed.tsx',
  'SocialHub.tsx',
  'Videos.tsx',
];

function addComponentImports(content) {
  // Check if imports already exist
  if (content.includes('LoadingSkeleton') && content.includes('Pagination')) {
    return content;
  }

  // Find the last import statement
  const importRegex = /^import\s+.*?from\s+['"].*?['"];/gm;
  const matches = [...content.matchAll(importRegex)];

  if (matches.length === 0) {
    return content;
  }

  const lastImport = matches[matches.length - 1];
  const insertPosition = lastImport.index + lastImport[0].length;

  const newImports = `\nimport LoadingSkeleton from '@/components/LoadingSkeleton';\nimport Pagination from '@/components/Pagination';\nimport { useState } from 'react';`;

  return (
    content.slice(0, insertPosition) +
    newImports +
    content.slice(insertPosition)
  );
}

function addPaginationLogic(content) {
  // Check if pagination logic already exists
  if (content.includes('const [currentPage, setCurrentPage]')) {
    return content;
  }

  // Find the function declaration
  const funcRegex = /export\s+default\s+function\s+\w+\s*\(\s*\)\s*\{/;
  const match = content.match(funcRegex);

  if (!match) {
    return content;
  }

  const insertPosition = match.index + match[0].length;

  const paginationCode = `
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;`;

  return (
    content.slice(0, insertPosition) +
    paginationCode +
    content.slice(insertPosition)
  );
}

function replaceLoadingSpinner(content) {
  // Replace simple loading spinners with LoadingSkeleton
  const spinnerPattern =
    /\{isLoading\s*\?\s*\(\s*<div[^>]*>\s*<Loader2[^>]*\/>\s*<\/div>\s*\)/g;

  if (spinnerPattern.test(content)) {
    return content.replace(
      spinnerPattern,
      '{isLoading ? (\n        <LoadingSkeleton count={12} type="grid" height="200px" />\n      )'
    );
  }

  return content;
}

function addPaginationComponent(content) {
  // Check if pagination is already added
  if (content.includes('<Pagination')) {
    return content;
  }

  // Find the closing tag of the main content grid/list
  const gridPattern = /(<\/div>\s*)\)\s*}\s*$/;
  const match = content.match(gridPattern);

  if (!match) {
    return content;
  }

  const paginationComponent = `
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              isLoading={isLoading}
            />
          )}
        </>
      )}
    </div>
  );
}`;

  return content.replace(gridPattern, paginationComponent);
}

function updatePage(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf-8');

    // Add imports
    content = addComponentImports(content);

    // Add pagination state
    content = addPaginationLogic(content);

    // Replace loading spinners
    content = replaceLoadingSpinner(content);

    // Add pagination component
    content = addPaginationComponent(content);

    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`✓ Updated: ${path.basename(filePath)}`);
    return true;
  } catch (error) {
    console.error(`✗ Error updating ${path.basename(filePath)}:`, error.message);
    return false;
  }
}

// Main execution
console.log('Starting component integration...\n');

let updated = 0;
let failed = 0;

pagesToUpdate.forEach((page) => {
  const filePath = path.join(pagesDir, page);
  if (fs.existsSync(filePath)) {
    if (updatePage(filePath)) {
      updated++;
    } else {
      failed++;
    }
  } else {
    console.warn(`⚠ File not found: ${page}`);
  }
});

console.log(`\n✓ Integration complete: ${updated} pages updated, ${failed} failed`);
