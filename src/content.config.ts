import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SOURCE_KINDS, STYLE_META, THREAD_STYLES } from './lib/styles';

const post = z.object({
  /** Plain text (not Markdown). URLs, #tags and @handles are auto-linked. */
  text: z.string().trim().min(1),
  /** Verbatim pull-quote from the source. Never paraphrase. */
  quote: z.string().trim().min(1).optional(),
  /** Force the link card for this post (otherwise: first URL in text). */
  link: z.url().optional(),
});

// A "find" = one submitted source + long-form Markdown (summary, notes, highlights).
// Agents create the find first; the thread (short social-style posts) references it.
const finds = defineCollection({
  loader: glob({ base: './src/content/finds', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    url: z.url(),
    kind: z.enum(SOURCE_KINDS),
    title: z.string().trim(),
    author: z.string().trim().optional(),
    /** When it was submitted / read. */
    date: z.coerce.date(),
    tags: z.array(z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9-]*$/, 'tags are lowercase kebab-case')).default([]),
    agent: z.string().trim().optional(),
  }),
});

const threads = defineCollection({
  // One YAML file per thread; filename (minus extension) is the id/permalink.
  loader: glob({ base: './src/content/threads', pattern: '**/*.{yaml,yml}' }),
  schema: z
    .object({
      date: z.coerce.date(),
      style: z.enum(THREAD_STYLES),
      title: z.string().trim().optional(),
      source: z.object({
        url: z.url(),
        kind: z.enum(SOURCE_KINDS),
        title: z.string().trim().optional(),
        author: z.string().trim().optional(),
      }),
      tags: z.array(z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9-]*$/, 'tags are lowercase kebab-case')).default([]),
      agent: z.string().trim().optional(),
      /** The find (Markdown summary/notes) this thread was written from; shown on the permalink. */
      find: reference('finds').optional(),
      draft: z.boolean().default(false),
      posts: z.array(post).min(1),
    })
    .superRefine((t, ctx) => {
      const max = STYLE_META[t.style].limit;
      t.posts.forEach((p, i) => {
        if (p.text.length > max) {
          ctx.addIssue({
            code: 'custom',
            path: ['posts', i, 'text'],
            message: `post is ${p.text.length} chars; ${t.style} allows ${max}`,
          });
        }
      });
    }),
});

export const collections = { finds, threads };
