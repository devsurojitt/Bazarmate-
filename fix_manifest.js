import fs from 'fs';

let content = fs.readFileSync('vite.config.ts', 'utf8');

content = content.replace(
  `          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png'
            }
          ]`,
  `          icons: [
            {
              src: 'favicon.ico',
              sizes: '64x64 32x32 24x24 16x16',
              type: 'image/x-icon'
            }
          ]`
);

fs.writeFileSync('vite.config.ts', content);
console.log("Fixed manifest icons");
