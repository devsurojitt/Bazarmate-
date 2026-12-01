import fs from 'fs';

let content = fs.readFileSync('vite.config.ts', 'utf8');
content = content.replace(
  "import {defineConfig} from 'vite';",
  "import {defineConfig} from 'vite';\nimport { VitePWA } from 'vite-plugin-pwa';"
);

content = content.replace(
  "plugins: [react(), tailwindcss()],",
  "plugins: [react(), tailwindcss(), VitePWA({ registerType: 'autoUpdate', workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg}'] } })],"
);

fs.writeFileSync('vite.config.ts', content);
console.log("Updated vite.config.ts");
