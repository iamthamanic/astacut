import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    name: 'Astacut - Faktencheck',
    description: 'Prüfe Webseiten und Links auf Vertrauenswürdigkeit',
    version: '1.0.0',
    permissions: ['activeTab', 'storage', 'scripting'],
    action: {
      default_popup: 'index.html',
    },
    content_scripts: [
      {
        matches: ['<all_urls>'],
        js: ['content-scripts/content.ts'],
      },
    ],
  },
});
