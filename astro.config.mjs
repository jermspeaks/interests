// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

// Static by default; only routes with `export const prerender = false` (e.g. /admin) run in the Worker.
export default defineConfig({
  site: 'https://interests.05152024.xyz',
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
});
