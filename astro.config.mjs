// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Live address. GitHub Pages serves it (custom domain set in the repo's Pages settings) and
  // redirects every old ponneeswaran.github.io URL here, path included. The previous address,
  // ponnesh.fourntech.com, is forwarded by a Cloudflare redirect rule on that domain. Printed contact
  // QR codes encode this address: if the site ever moves again, keep this one redirecting.
  site: 'https://ponnesh.velagam.co.in',
});
