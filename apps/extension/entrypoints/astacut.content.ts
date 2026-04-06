import { defineContentScript } from 'wxt/sandbox';
import { mountContentScript } from '../src/content-scripts/content';

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    mountContentScript();
  },
});
