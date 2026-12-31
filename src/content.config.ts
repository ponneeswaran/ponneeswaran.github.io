// Blog posts are Markdown files in src/content/blog. The file name is the URL: hello.md -> /blog/hello/
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categoryIds } from './data/categories';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    /** One of src/data/categories.ts. Required: it also decides if the post opens with the disclaimer. */
    category: z.enum(categoryIds),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Decorative cover. "coins" = a tray of coins from the collection. */
    cover: z.enum(['coins']).optional(),
  }),
});

export const collections = { blog };
