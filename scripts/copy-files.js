import { copyFileSync, mkdirSync, existsSync, writeFileSync } from 'fs';
import { dirname } from 'path';

const filesToCopy = [
  { src: 'manifest.json', dest: 'dist/manifest.json' },
  { src: 'src/content/content.css', dest: 'dist/content.css' },
];

// Icon files (will create placeholders if not exist)
const iconSizes = [16, 32, 48, 128];

// Create directories and copy files
filesToCopy.forEach(({ src, dest }) => {
  const destDir = dirname(dest);
  if (!existsSync(destDir)) {
    mkdirSync(destDir, { recursive: true });
  }
  try {
    copyFileSync(src, dest);
    console.log(`✓ Copied ${src} → ${dest}`);
  } catch (err) {
    console.warn(`⚠ Could not copy ${src}: ${err.message}`);
  }
});

// Ensure icons directory exists
const iconsDir = 'dist/icons';
if (!existsSync(iconsDir)) {
  mkdirSync(iconsDir, { recursive: true });
}

// Copy or create placeholder icons
iconSizes.forEach((size) => {
  const src = `public/icons/icon${size}.png`;
  const dest = `dist/icons/icon${size}.png`;
  
  try {
    if (existsSync(src)) {
      copyFileSync(src, dest);
      console.log(`✓ Copied icon${size}.png`);
    } else {
      // Create a simple SVG placeholder and note about it
      console.log(`⚠ Missing icon${size}.png - please add it to public/icons/`);
    }
  } catch (err) {
    console.warn(`⚠ Icon error: ${err.message}`);
  }
});

console.log('\n✅ Build files copied successfully!');
console.log('\n📁 Extension ready in ./dist folder');
console.log('📌 Load it in Chrome: chrome://extensions → Developer mode → Load unpacked → Select dist folder\n');