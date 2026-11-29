#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.join(__dirname, '../client/src/pages');

console.log(`\n🔧 Fixing duplicate data variables...\n`);

let fixed = 0;

const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));

files.forEach(fileName => {
  const filePath = path.join(pagesDir, fileName);
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Find all occurrences of "const data = [];" and remove duplicates
  const matches = content.match(/const data = \[\];/g);
  
  if (matches && matches.length > 1) {
    // Keep only the first occurrence
    let count = 0;
    content = content.replace(/const data = \[\];/g, () => {
      count++;
      return count === 1 ? 'const data = [];' : '';
    });
    
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`✅ Fixed: ${fileName} (removed ${matches.length - 1} duplicate)`);
    fixed++;
  }
});

console.log(`\n✨ Complete!\n`);
console.log(`📊 Results: ✅ Fixed ${fixed} files\n`);
