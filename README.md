# ponneeswaran.github.io

Personal site of Ponneeswaran Natarajan, being rebuilt from scratch.
Merges to `master` deploy automatically to GitHub Pages via `.github/workflows/deploy.yml`.

Branch and PR previews are built by Cloudflare Workers from `wrangler.jsonc`, which serves the same `site/` folder.
Each pushed branch gets its own preview link, shown on its pull request.
