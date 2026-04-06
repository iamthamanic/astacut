import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    name: 'Astacut - Faktencheck',
    description: 'Prüfe Webseiten und Links auf Vertrauenswürdigkeit',
    version: '1.0.0',
    permissions: ['activeTab', 'storage', 'scripting'],
  },
});
