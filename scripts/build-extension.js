import { execSync } from 'child_process';
import { copyFileSync, mkdirSync, existsSync, writeFileSync } from 'fs';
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
    console.warn(`⚠ Could not copy ${src}`);
  }
});

// Create icons directory
const iconsDir = 'dist/icons';
if (!existsSync(iconsDir)) {
  mkdirSync(iconsDir, { recursive: true });
}

// Copy icons if they exist, otherwise create placeholders
const sizes = [16, 32, 48, 128];
sizes.forEach(size => {
  const src = `public/icons/icon${size}.png`;
  const dest = `dist/icons/icon${size}.png`;
  
  if (existsSync(src)) {
    copyFileSync(src, dest);
    console.log(`✓ icon${size}.png copied`);
  } else {
    // Create a simple placeholder SVG
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
      <rect width="100" height="100" rx="20" fill="#202123"/>
      <circle cx="50" cy="50" r="30" fill="none" stroke="#10a37f" stroke-width="8"/>
      <line x1="35" y1="35" x2="65" y2="65" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
      <line x1="65" y1="35" x2="35" y2="65" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
    </svg>`;
    
    writeFileSync(dest.replace('.png', '.svg'), svg);
    console.log(`⚠ Created placeholder icon${size}.svg (convert to PNG)`);
  }
});

console.log('\n✅ Extension built successfully!');
console.log('\n📂 Load extension from: ./dist');
console.log('   1. Go to chrome://extensions');
console.log('   2. Enable Developer Mode');
console.log('   3. Click "Load unpacked"');
console.log('   4. Select the dist folder\n');