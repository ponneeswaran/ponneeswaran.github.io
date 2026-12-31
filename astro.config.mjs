// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Live address. GitHub Pages serves it (custom domain set in the repo's Pages settings) and
  // redirects every old ponneeswaran.github.io URL here, path included. Printed contact QR codes
  // encode this domain: if the site ever moves again, keep this one redirecting.
  site: 'https://ponnesh.velagam.co.in',
  // Writes /sitemap-index.xml for search engines. Leave out pages marked noindex (404 is skipped anyway).
  integrations: [sitemap({ filter: (page) => new URL(page).pathname !== '/design/' })],
});
