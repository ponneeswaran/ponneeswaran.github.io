# ponneeswaran.github.io

Personal site of Ponneeswaran Natarajan, built with [Astro](https://astro.build).

- `npm install`, then `npm run dev` for a local server, or `npm run build` to produce `dist/`.
- Pages live in `src/pages/`, the shared layout in `src/layouts/Base.astro`, reusable pieces in `src/components/`.
- Design tokens (colour, type, spacing) are in `src/styles/tokens.css`; nav and social links in `src/data/site.ts`.
  `/design/` shows every token and component in both themes. Build new UI from these rather than one-off values.
- Merges to `master` deploy to GitHub Pages via `.github/workflows/deploy.yml`, which builds and publishes `dist/`.
- Branch and PR previews are built by Cloudflare Workers Builds from `wrangler.jsonc`, serving the same `dist/`.
  The Worker's build command in the Cloudflare dashboard must be `npm run build`.
