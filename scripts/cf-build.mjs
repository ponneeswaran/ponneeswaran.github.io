// Runs after `npm ci`. On Cloudflare Workers Builds (WORKERS_CI=1) it builds the
// site, so preview/deploy commands find ./dist even if the dashboard's
// build command isn't applied. Elsewhere it does nothing.
import { execSync } from 'node:child_process';

if (process.env.WORKERS_CI === '1') {
  execSync('npm run build', { stdio: 'inherit' });
}
