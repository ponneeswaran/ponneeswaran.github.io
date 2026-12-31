-- One row per blog post: running totals only, nothing about who viewed or voted.
-- worker/posts.ts also creates this table by itself the first time it is needed, so there is
-- no manual step after a merge. Keep the two in sync.
CREATE TABLE IF NOT EXISTS posts (
  slug TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  dislikes INTEGER NOT NULL DEFAULT 0
);
