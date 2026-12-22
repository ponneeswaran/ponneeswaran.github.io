// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Live address. GitHub Pages serves it (custom domain set in the repo's Pages settings) and
  // redirects every old ponneeswaran.github.io URL here, path included. Printed contact QR codes
  // encode this domain: if the site ever moves again, keep this one redirecting. The first custom
  // domain, ponni.fourntech.com, redirects here via a Cloudflare redirect rule (fourntech.com zone).
  site: 'https://ponnesh.fourntech.com',
});
