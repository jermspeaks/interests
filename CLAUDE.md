# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Code architecture

"Interesting Finds" is an Astro 7 site deployed to Cloudflare Workers. It's static by default; only `/admin` renders on demand. `docs/PLAN.md` is the source of truth for decisions, the design system, routes and the build-phase checklist. Update it when a decision changes.

- **Content**: `src/content.config.ts` validates `src/content/threads/*.yaml` with Zod. The per-post character limit comes from `STYLE_META` in `src/lib/styles.ts` and is enforced in the schema. Read threads through `src/lib/threads.ts` (`getPublishedThreads` hides drafts outside dev). Don't call `getCollection` directly in pages.
- **Finds** (`src/content/finds/*.md`) hold the long-form Markdown (summary and notes). A thread links to one with `find: reference('finds')`, and the permalink renders it with `render()`. `getUnthreadedFinds()` powers the `/admin` inbox. There's no database; submissions go through git.
- **Post rendering**: `segmentPost()` in `src/lib/threads.ts` tokenizes plain text into url/tag/handle segments and strips a trailing card URL. `cardUrl()` decides which link becomes the card. YouTube cards become `VideoEmbed.astro` (a thumbnail facade that swaps in a youtube-nocookie iframe on click; helpers in `src/lib/url.ts`). X status links become `XThread.astro`, the author's own thread from the `src/data/x.json` cache (`src/lib/x.ts#getXThread`). It's compact with `<details>` in the feed and in full on the permalink.
- **Link previews**: `scripts/fetch-og.ts` (plain TypeScript run by Node 24, so imports need `.ts` extensions) writes `src/data/og.json` and `public/og/*.webp`. For X status URLs it also pulls the author's self-thread from the public fxtwitter API (`api.fxtwitter.com/2/thread/<id>`) into `src/data/x.json`, with avatars and images in `public/x/`; types are in `src/lib/x-types.ts`. `src/lib/og.ts#getPreview` reads them at build time and never touches the network. Both share `src/lib/url.ts#normalizeUrl` as the cache key, so keep that file free of Astro imports.
- **Share images**: `src/lib/share-image.ts` (satori → sharp) is used by the prerendered `src/pages/og.png.ts` and `src/pages/t/[id]/og.png.ts`. These need Node APIs, which is why `astro.config.mjs` sets `prerenderEnvironment: 'node'`. Satori only supports a subset of CSS: every multi-child div needs `display: flex`, and the root is fixed at 1200×630.
- **Admin**: `src/pages/admin/*` sets `prerender = false` and runs in workerd. Cloudflare Access protects `/admin*`, and `src/lib/access.ts` also verifies the `Cf-Access-Jwt-Assertion` JWT using `ACCESS_TEAM_DOMAIN`/`ACCESS_AUD` from `wrangler.jsonc` vars. It accepts user emails and service tokens (`common_name`), and fails closed if they're unset and is bypassed in dev. Sessions are disabled (`session: false`).
- **UI**: Tailwind v4. Tokens are in `src/styles/global.css` (`@theme inline` maps CSS variables to `bg-bg`, `text-ink`, `bg-primary`, `shadow-brutal`, …). Use the tokens, never raw hex values. shadcn-style primitives live in `src/components/ui/` (cva + `cn()` from `src/lib/utils.ts`). Reading the site needs no JS. `<details>` expands threads. `ShareBar.astro` on the permalink uses plain intent links for X, Bluesky, Threads and LinkedIn. Mastodon (it prompts once for the reader's server and saves it in `localStorage.mastodonInstance`), copy link and the native share sheet are revealed by its script.
- **Theme**: the inline script in `src/layouts/Layout.astro` sets `data-theme` and `data-theme-pref` on `<html>` from `localStorage.theme` (unset = system). `ThemeToggle.astro` calls `window.__applyTheme`. Dark tokens also apply without JS through a `prefers-color-scheme` fallback.
- **Deploy**: `.github/workflows/deploy.yml` runs check, build and `wrangler deploy` on every push to `main`. `npm run deploy` is the manual fallback.
- **Build output**: `dist/client` (assets) and `dist/server` (Worker). The adapter writes the real deploy config to `dist/server/wrangler.json`; `wrangler.jsonc` at the root is the source.

## Verifying UI changes

Start the dev server with `npx astro dev --background`. The Playwright CLI is installed, so you can take screenshots, e.g. `playwright screenshot --full-page --color-scheme=dark http://localhost:4321/ out.png`. Check light, dark and a 390px-wide viewport. Stop the server with `npx astro dev stop`.
