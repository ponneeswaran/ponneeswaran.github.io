// Blog posts are Markdown files in src/content/blog. The file name is the URL: hello.md -> /blog/hello/
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Decorative cover. "coins" = a tray of coins from the collection. */
    cover: z.enum(['coins']).optional(),
  }),
});

export const collections = { blog };
