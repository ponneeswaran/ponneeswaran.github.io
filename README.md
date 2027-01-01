# ponneeswaran.github.io

Personal site of Ponneeswaran Natarajan, built with [Astro](https://astro.build). Live at
<https://ponnesh.velagam.co.in> (old `ponneeswaran.github.io` links redirect there).

- `npm install`, then `npm run dev` for a local server, or `npm run build` to produce `dist/`.
- Pages live in `src/pages/`, the shared layout in `src/layouts/Base.astro`, reusable pieces in `src/components/`.
- Design tokens (colour, type, spacing) are in `src/styles/tokens.css`; nav and social links in `src/data/site.ts`.
  `/design/` shows every token and component in both themes. Build new UI from these rather than one-off values.
- Blog posts are Markdown in `src/content/blog/`. Each needs a `category` from `src/data/categories.ts`;
  `geopolitics` posts open with the disclaimer automatically.
- `src/pages/privacy.md` describes what the site stores and which services it loads. Update it (and its date) when that changes.
- Merges to `master` deploy to GitHub Pages via `.github/workflows/deploy.yml`, which builds and publishes `dist/`.
  The custom domain is set in the repo's Pages settings, with a DNS-only `CNAME ponnesh → ponneeswaran.github.io`
  record in Cloudflare (velagam.co.in).
  The `site` value in `astro.config.mjs` drives canonical links, the contact QR and the vCard.
- Branch and PR previews are built by Cloudflare Workers Builds from `wrangler.jsonc`, serving the same `dist/`.
  The Worker's build command in the Cloudflare dashboard must be `npm run build`.
- Coin photos load from Numista, unless `public/coin-photos/` has the owner's own photo of that coin.
  `scripts/coin-photos.py` crops and names those; its first lines explain how. Don't store Numista's photos there.
