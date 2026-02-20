import { execSync } from 'child_process';
import { copyFileSync, mkdirSync, existsSync } from 'fs';
import { dirname } from 'path';

console.log('🔧 Building extension scripts...\n');

// Build background script
console.log('Building background.js...');
execSync('npx esbuild src/background/background.ts --bundle --outfile=dist/background.js --format=esm --target=chrome90', {
  stdio: 'inherit'
});

// Build content script
console.log('Building content.js...');
execSync('npx esbuild src/content/content.ts --bundle --outfile=dist/content.js --format=iife --target=chrome90', {
  stdio: 'inherit'
});

console.log('\n📦 Copying extension files...\n');

// Files to copy
const copies = [
  ['manifest.json', 'dist/manifest.json'],
  ['src/content/content.css', 'dist/content.css'],
  ['public/icons/icon16.png', 'dist/icons/icon16.png'],
  ['public/icons/icon32.png', 'dist/icons/icon32.png'],
  ['public/icons/icon48.png', 'dist/icons/icon48.png'],
  ['public/icons/icon128.png', 'dist/icons/icon128.png'],
];

copies.forEach(([src, dest]) => {
  const destDir = dirname(dest);
  if (!existsSync(destDir)) {
    mkdirSync(destDir, { recursive: true });
  }
  try {
    copyFileSync(src, dest);
    console.log(`✓ ${src} → ${dest}`);
  } catch (e) {
    console.warn(`⚠ Could not copy ${src}: ${e.message}`);
  }
});

console.log('\n✅ Extension built successfully!');
console.log('\n📂 Load extension from: ./dist');