import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    category: z.enum(['ai', 'workflows', 'learning-os', 'python']),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    weekly: z.boolean().default(true),
    readingTime: z.string().optional(),
    relatedProjects: z.array(z.string()).default([]),
  }),
});

export const collections = { posts };
