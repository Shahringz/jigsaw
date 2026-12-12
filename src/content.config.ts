import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '{fa,en,ar}/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    featured: z.boolean().default(false),
    description: z.string(),
    // Keep the editorial date stable; use the first publication instant for archive order.
    publishedAt: z.coerce.date().optional(),
    date: z.coerce.date(),
    modified: z.coerce.date().optional(),
    author: z.string(),
    category: z.enum(['studio', 'campaigns', 'research', 'ai', 'branding', 'social']).default('studio'),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    relatedWork: z.enum(['cover', 'print', 'motion']).optional(),
  }),
});

export const collections = { blog };
