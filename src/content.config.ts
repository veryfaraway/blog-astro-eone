import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const postSchema = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  category: z.string(),
  tags: z.array(z.string()).default([]),
  thumbnail: z.string().optional(),
  watermark: z.union([z.boolean(), z.enum(['nakgwan', 'wax'])]).optional(),
  draft: z.boolean().default(false),
  lang: z.enum(['ko', 'en']).default('ko'),
  series: z.string().optional(),
  series_order: z.number().optional(),
  affiliate: z.boolean().default(false),
});

const generatePostId = ({ entry }: { entry: string }) =>
  entry.replace(/\.(md|mdx)$/i, '').toLowerCase();

export const collections = {
  life: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/life', generateId: generatePostId }),
    schema: postSchema,
  }),
  money: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/money', generateId: generatePostId }),
    schema: postSchema,
  }),
  culture: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/culture', generateId: generatePostId }),
    schema: postSchema,
  }),
  tools: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/tools', generateId: generatePostId }),
    schema: postSchema,
  }),
  dev: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/dev', generateId: generatePostId }),
    schema: postSchema,
  }),
};
