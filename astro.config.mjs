// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

const SITE = 'https://interests.05152024.xyz';

// Thread dates for sitemap <lastmod>, read straight from the YAML (config can't use astro:content).
const THREADS_DIR = new URL('./src/content/threads/', import.meta.url);
const threadDates = new Map(
  readdirSync(THREADS_DIR)
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => [f.replace(/\.yaml$/, ''), readFileSync(new URL(f, THREADS_DIR), 'utf8').match(/^date:\s*(\S+)/m)?.[1]])
    .filter(([, date]) => date)
    .map(([id, date]) => [id, new Date(/** @type {string} */ (date)).toISOString()]),
);
const NOT_IN_SITEMAP = /\/(admin|styleguide|search|404)(\/|$)/;

// Static by default; only routes with `export const prerender = false` (e.g. /admin) run in the Worker.
export default defineConfig({
  site: SITE,

  // No sessions: Access handles auth, so don't provision a SESSION KV namespace.
  session: false,

  vite: {
    plugins: [tailwindcss()],
  },

  adapter: cloudflare({
    // Share images (satori + sharp + node:fs) are prerendered, so prerender in Node rather than workerd.
    prerenderEnvironment: 'node',
    // We pre-process images ourselves (scripts/fetch-og.ts); no Images binding needed.
    imageService: 'compile',
  }),

  integrations: [
    sitemap({
      filter: (page) => !NOT_IN_SITEMAP.test(new URL(page).pathname),
      serialize(item) {
        const id = new URL(item.url).pathname.match(/^\/t\/([^/]+)\/$/)?.[1];
        const lastmod = id && threadDates.get(id);
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
    }),
  ],
});