// Views and thumbs up/down for blog posts.
//
//   GET  /api/post?slug=x             { views, likes }
//   POST /api/post?slug=x&view=1      count one view
//   POST /api/post?slug=x&from=&to=   change a vote; from/to are "up", "down" or empty (no vote)
//
// Thumbs down are counted but never sent to the page. To see them:
//   SELECT * FROM posts   (D1 database "site-visitors")
//
// Only totals are kept, so the browser remembers its own vote and says what it is changing from.

import type { Env } from './index';

type Vote = '' | 'up' | 'down';
type Totals = { views: number; likes: number };

const isVote = (v: string | null): v is Vote => v === '' || v === 'up' || v === 'down';
const NONE: Totals = { views: 0, likes: 0 };

// Same as migrations/0003_posts.sql. Checked once per running copy of the Worker.
let ready = false;
async function ensureTable(env: Env) {
  if (ready) return;
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS posts (
      slug TEXT PRIMARY KEY,
      views INTEGER NOT NULL DEFAULT 0,
      likes INTEGER NOT NULL DEFAULT 0,
      dislikes INTEGER NOT NULL DEFAULT 0
    )`,
  ).run();
  ready = true;
}

/** Returns the post's totals after any change, or null if the request makes no sense. */
export async function post(req: Request, env: Env, count: { views: boolean; votes: boolean }): Promise<Totals | null> {
  const url = new URL(req.url);
  const slug = url.searchParams.get('slug') ?? '';
  if (!/^[\w-]{1,120}$/.test(slug)) return null;
  await ensureTable(env);

  const read = async () =>
    (await env.DB.prepare('SELECT views, likes FROM posts WHERE slug = ?1').bind(slug).all<Totals>()).results[0];
  if (req.method === 'GET') return (await read()) ?? NONE;

  let view = 0, up = 0, down = 0;
  if (url.searchParams.get('view') === '1') {
    if (count.views) view = 1;
  } else {
    const from = url.searchParams.get('from'), to = url.searchParams.get('to');
    if (!isVote(from) || !isVote(to) || from === to) return null;
    if (count.votes) {
      up = Number(to === 'up') - Number(from === 'up');
      down = Number(to === 'down') - Number(from === 'down');
    }
  }
  if (!view && !up && !down) return (await read()) ?? NONE;

  const update = async () =>
    (await env.DB.prepare(
      `UPDATE posts SET views = views + ?2, likes = MAX(0, likes + ?3), dislikes = MAX(0, dislikes + ?4)
       WHERE slug = ?1 RETURNING views, likes`,
    ).bind(slug, view, up, down).all<Totals>()).results[0];

  const updated = await update();
  if (updated) return updated;
  // First time for this post: only real posts get a row, so made-up names can't fill the table.
  const page = await env.ASSETS.fetch(new Request(new URL(`/blog/${slug}/`, url)));
  if (!page.ok) return null;
  await env.DB.prepare('INSERT INTO posts (slug) VALUES (?1) ON CONFLICT (slug) DO NOTHING').bind(slug).run();
  return (await update()) ?? NONE;
}
