#!/usr/bin/env node

/**
 * Fix GridItem Type Conflicts
 * Updates all pages to use unified GridItem type from @/types/grid
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.join(__dirname, '../client/src/pages');

// Get all TypeScript/TSX files
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));

console.log(`\n🔧 Fixing GridItem type conflicts in ${files.length} pages...\n`);

let fixed = 0;
let skipped = 0;

files.forEach(file => {
  const filePath = path.join(pagesDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');

  // Check if file has local GridItem interface
  if (content.includes('interface GridItem')) {
    // Remove local GridItem interface definition
    content = content.replace(
      /interface GridItem \{[\s\S]*?\n\}/,
      ''
    );

    // Remove duplicate interface definitions
    content = content.replace(/interface GridItem[\s\S]*?\n\}/g, '');

    // Add unified import if not already present
    if (!content.includes("import type { GridItem }")) {
      // Find the import section
      const importMatch = content.match(/import.*from ['"]@\/components\/ContentGrid['"];/);
      if (importMatch) {
        content = content.replace(
          importMatch[0],
          `${importMatch[0]}\nimport type { GridItem } from '@/types/grid';`
        );
      } else {
        // Add import at the top after other imports
        const lastImport = content.lastIndexOf("import");
        const endOfLine = content.indexOf('\n', lastImport);
        content = content.slice(0, endOfLine + 1) + `import type { GridItem } from '@/types/grid';\n` + content.slice(endOfLine + 1);
      }
    }

    // Clean up extra blank lines
    content = content.replace(/\n\n\n+/g, '\n\n');

    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`✅ Fixed: ${file}`);
    fixed++;
  } else {
    skipped++;
  }
});

console.log(`\n✨ Complete! Fixed ${fixed} files, skipped ${skipped} files\n`);
