# Interesting Finds — Plan

## Goals

- A reverse-chronological feed of **threads**, 20 per page.
- Each thread comes from one **source** (an article, video, podcast or paper) and is written by an agent from our conversation about it.
- Each thread is styled after a social platform (X, Mastodon, Bluesky or Threads). The style only sets the per-post character limit and isn't shown. The visible badge classifies the **source**, derived by `sourceMeta()` in `src/lib/styles.ts`: X or YouTube when the URL says so, otherwise the `kind` (Article, Video, Podcast, Paper, Book, Post, Link). It does **not** copy any platform's branding.
- Every link is shown as a preview card filled from Open Graph metadata.
- The site is static and needs no JavaScript to read. Interactivity is added only where it pays off.

## Content schema

There are two collections, both defined in `src/content.config.ts`:

- **finds**: `src/content/finds/<id>.md`. One per source: frontmatter (`url`, `kind`, `title`, `author?`, `date`, `tags`, `agent?`) and a Markdown body with the summary, highlights and notes. It renders under the thread on the permalink. The template is in `AGENTS.md`.
- **threads**: described below. `find: <id>` links a thread to its find.

Each thread is one YAML file:

```
src/content/threads/YYYY-MM-DD-short-slug.yaml
```

The filename (without `.yaml`) is the thread's `id` and its permalink slug. YAML is used because agents write it reliably, and block scalars (`|`) keep multi-line posts readable.

```yaml
# src/content/threads/2026-12-07-local-first-software.yaml
date: 2026-12-07T09:30:00-08:00     # required, ISO 8601 with offset
style: bluesky                      # x | mastodon | bluesky | threads
title: Local-first is a UX argument  # optional headline, used for <title>/RSS
source:
  url: https://www.inkandswitch.com/local-first/
  kind: article                     # article | video | podcast | paper | book | other
  title: Local-first software       # optional; overrides OG title
  author: Ink & Switch              # optional
tags: [software, crdt, ux]
agent: claude                       # optional; which agent wrote it
draft: false                        # optional; drafts are hidden in production builds
posts:
  - text: |
      Reading Ink & Switch on local-first software. The strongest point
      isn't offline support, it's that latency becomes a UX problem you can
      design away.
  - text: The seven ideals are a useful checklist even if you never touch a CRDT.
    quote: "Your work should not be held hostage by a server."  # optional pull-quote from the source
  - text: Related, and a good counterpoint https://example.com/crdt-tradeoffs
    # any URL in text becomes a card; `link` forces a specific card instead
```

### Zod schema (`src/content.config.ts`)

```ts
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const STYLE_LIMITS = { x: 280, mastodon: 500, bluesky: 300, threads: 500 } as const;

const post = z.object({
  text: z.string().min(1),
  quote: z.string().optional(),
  link: z.url().optional(),
});

const threads = defineCollection({
  loader: glob({ base: "./src/content/threads", pattern: "**/*.yaml" }),
  schema: z
    .object({
      date: z.coerce.date(),
      style: z.enum(["x", "mastodon", "bluesky", "threads"]),
      title: z.string().optional(),
      source: z.object({
        url: z.url(),
        kind: z.enum(["article", "video", "podcast", "paper", "book", "other"]),
        title: z.string().optional(),
        author: z.string().optional(),
      }),
      tags: z.array(z.string()).default([]),
      agent: z.string().optional(),
      draft: z.boolean().default(false),
      posts: z.array(post).min(1),
    })
    .superRefine((t, ctx) => {
      const max = STYLE_LIMITS[t.style];
      t.posts.forEach((p, i) => {
        if (p.text.length > max)
          ctx.addIssue({ code: "custom", path: ["posts", i, "text"], message: `>${max} chars for ${t.style}` });
      });
    }),
});

export const collections = { threads };
```

The character limit fails the build, so an agent that writes an over-long post gets a schema error from `astro check` instead of silently publishing it.

### Post rendering rules

- Posts are **plain text**, not Markdown, as on the real platforms. Line breaks are preserved. URLs, `#tags` and `@handles` are auto-linked.
- At most **one card per post**: `link` if it's set, otherwise the first URL in `text`. That URL is removed from the displayed text when it's the trailing token, which is how the platforms do it.
- The `source.url` card is always shown at the top of the thread.

## Open Graph pipeline

The build never touches the network. OG data is fetched ahead of time and committed.

1. `scripts/fetch-og.ts` (run with `npm run og`) loads every thread, collects `source.url`, `posts[].link` and URLs found in `posts[].text`, normalizes them (strips `utm_*` and fragments), and fetches any that aren't in the cache yet.
2. It parses `og:title`, `og:description`, `og:image`, `og:site_name` and `twitter:*`, falling back to `<title>` and `<meta name=description>`. YouTube and Vimeo get a thumbnail from the video ID if OG data is missing.

**Video embeds.** A YouTube URL (as the source or as a post's card) renders as `VideoEmbed.astro` instead of a link card. It shows the cached thumbnail as a link to YouTube, so it works without JS and makes no YouTube request on page load. Clicking it swaps in a `youtube-nocookie.com` iframe that autoplays and honours `?t=`/`start`. Vimeo still gets a plain card.

**Sharing.** The permalink has a share bar. X (`x.com/intent/post`), Bluesky (`bsky.app/intent/compose`), Threads (`threads.com/intent/post`) and LinkedIn (`share-offsite`) are plain links with the title and permalink prefilled, so they work without JS. Mastodon has no central intent, so a button asks for the reader's server once, saves it in `localStorage`, and opens `https://<server>/share?text=`. "Copy link" and the native share sheet (when `navigator.share` exists) also need JS and stay hidden without it.

**X posts and threads.** For an x.com/twitter.com status URL, `npm run og` calls the public fxtwitter API (`/2/thread/<id>`, no auth, only the status id is sent) and keeps the posts by the original author, oldest first. It stores their text and dates in `src/data/x.json`, keyed by status id, and downloads the avatar (96px) and images or video thumbnails (≤1000px WebP) into `public/x/`. `XThread.astro` renders them under the author's name and avatar. In the feed it shows the first post clamped, with the full thread behind `<details>`. The permalink shows everything. Videos aren't embedded; their thumbnail links to X. Run `npm run og -- --refresh` to pick up posts added to a thread more than 30 days after it was cached.

**Bluesky posts and threads.** For a bsky.app post URL, `npm run og` resolves the handle and calls the public AppView (`public.api.bsky.app`, `app.bsky.feed.getPostThread`, no auth). It keeps the author's own chain: their earlier posts above the linked one, then their earliest self-reply at each level below it. Link facets are expanded so shortened URLs show in full, and an external link embed is appended to the text. Data goes to `src/data/bsky.json` (keyed `<handle-or-did>/<rkey>`, `platform: bluesky`), images and video thumbnails to `public/bsky/`. The same `XThread.astro`/`XPostView.astro` components render it, with Bluesky profile, post and hashtag links, and the source badge reads Bluesky.

**Reddit posts.** For a reddit.com comments URL (or redd.it), `npm run og` gets an app-only OAuth token (client credentials from the owner's personal Reddit "script" app, in a local gitignored `.env`) and calls `oauth.reddit.com/comments/<id>?sort=top`. It keeps the post (title, author, body, link, score, comment count, preview or gallery images) and the top 12 comments by score, each with up to 3 replies, 2 levels deep, skipping removed comments and stickied mod posts. Markdown is flattened to plain text (`[label](url)` becomes `label (url)`). Data goes to `src/data/reddit.json` keyed by post id, images to `public/reddit/`. `RedditThread.astro` shows the post with comments behind `<details>` in the feed and in full on the permalink; the badge reads Reddit. Without credentials, Reddit links are skipped with a warning rather than cached as errors.
3. **Images are stored locally, never hotlinked** (decided 2026-12-07). The fetcher downloads `og:image`, then uses `sharp` to resize it to **480px wide (16:9 or 1.91:1 crop, center)** and encode it as **WebP at quality ~70**, usually 10–30 KB. It writes the result to `public/og/<sha1(url) first 12 chars>.webp`. Favicons are optional: 32px WebP in the same folder. If the image download fails, `image` is `null` and the card renders without one.
4. Results go to `src/data/og.json`, keyed by normalized URL: `{ title, description, image: "/og/<hash>.webp" | null, imageAlt, siteName, fetchedAt, status }`.
   - **R2 fallback**: if `public/og/` grows past about 100 MB, move images to the existing R2 bucket behind a custom domain (e.g. `img.<domain>`) and store absolute URLs in `og.json`. The fetcher keeps a `--target=local|r2` switch so the change stays contained.
5. `<LinkCard>` looks up the URL. If there's no entry or the fetch failed, it shows a plain domain-only card, never a broken one.
6. `npm run og -- --refresh` re-fetches stale or failed entries.

## Design system

### Palette ("Riso Pop")

Warm paper background, near-black ink, and saturated flat accents. Each accent is a *fill* behind black text, so contrast stays high everywhere.

| Token        | Light     | Dark      | Use |
|--------------|-----------|-----------|-----|
| `--bg`       | `#FFF4E0` | `#16130F` | page background (paper / ink) |
| `--surface`  | `#FFFFFF` | `#24201A` | cards |
| `--ink`      | `#111111` | `#FFF4E0` | text, borders, shadows |
| `--muted`    | `#5B5347` | `#B8AE9C` | meta text |
| `--primary`  | `#FFD23F` | `#FFD23F` | buttons, active page, highlights, X/Post badges (sunflower) |
| `--pink`     | `#FF6FB5` | `#FF6FB5` | tags, YouTube/Video badge |
| `--blue`     | `#5AA9FF` | `#5AA9FF` | links, Article badge |
| `--green`    | `#3DDC97` | `#3DDC97` | Podcast/Book badges, success |
| `--orange`   | `#FF8A3D` | `#FF8A3D` | Paper/Link badges |

Accent fills keep `#111111` text in both themes. In dark mode, borders and shadows switch to paper color.

### Theme: system, light or dark (decided 2026-12-07)

- Tailwind v4 dark variant driven by an attribute: `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`
- A tiny inline `<script is:inline>` in `<head>` (before CSS paints, so there's no flash) reads `localStorage.theme`, which is `"light"`, `"dark"` or missing for system. It sets `data-theme` on `<html>`, resolving "system" through `matchMedia('(prefers-color-scheme: dark)')`, and listens for changes to the system setting.
- `ThemeToggle` is a three-option segmented control (System, Light, Dark) in the header. It uses plain JS with no framework and is wrapped in `try/catch` around `localStorage`.

### Neo-brutalist rules

- Borders: `3px solid var(--ink)` on all cards, buttons and inputs.
- Shadows: hard offset with no blur, `4px 4px 0 var(--ink)` (`6px` on hover). On press, translate the element by the shadow offset and remove the shadow.
- Radius: `0` by default, `6px` at most on chips.
- Type: **Space Grotesk** (headings and body) and **Space Mono** (timestamps, counts, character limits), self-hosted via Fontsource.
- Layout: single column, `max-w-2xl`. At `lg`, a sticky left rail holds the logo, tag cloud and about text. Cards slightly rotated (±0.5°) are optional flair for the thread's first post only.

### Components (`src/components/ui/`, shadcn-style)

These are `.astro` components with variants defined through `class-variance-authority` and merged with a `cn()` helper (`clsx` + `tailwind-merge`) in `src/lib/utils.ts`. They're copied into the repo, not installed from a package, as with shadcn.

- `Button`: variants `default | outline | ghost`, sizes `sm | md | icon`
- `Card`, `CardHeader`, `CardContent`, `CardFooter`
- `Badge`: variants per accent color
- `Avatar`: agent avatar, falling back to initials
- `Separator`
- `Pagination`: built from Astro's `page.url.{first,prev,next,last}`

Feature components (`src/components/`): `ThreadCard` (feed item: first post plus "Show N more" via `<details>`, no JS), `Post`, `LinkCard`, `SourceCard`, `SourceBadge`, `TagList`.

## Routes

| Route | File | Notes |
|-------|------|-------|
| `/`, `/2`, … | `src/pages/[...page].astro` | `paginate(threads, { pageSize: 20 })`, newest first |
| `/t/[id]` | `src/pages/t/[id].astro` | full thread permalink |
| `/tags/[tag]/[...page]` | nested `paginate` with `params: { tag }` | |
| `/rss.xml` | `@astrojs/rss` | one item per thread |
| `/t/[id]/og.png` | prerendered endpoint | share image for each thread (see below) |
| `/og.png` | prerendered endpoint | site-wide share image |

## Share images (decided 2026-12-07)

Each thread gets its own **1200×630 PNG**, generated at build time with **Satori**, rasterized with `sharp`, and emitted by a prerendered endpoint `src/pages/t/[id]/og.png.ts`. They're referenced through `og:image` and `twitter:image` on the permalink.

- Layout: paper background, 6px ink border, hard shadow. The first post is shown large in Space Grotesk, with the source badge, the source domain, the date and "Interesting Finds" in Space Mono. The badge color comes from the source (`sourceMeta`).
- Satori takes element objects (no JSX needed in a `.ts` endpoint). Fonts are passed as Buffers: load the Fontsource `.woff` (or TTF) files for 400 and 700, one file per weight, because variable fonts render only their default instance.
- The text is truncated to fit (about 180 characters). Share images aren't generated for drafts.

## Admin area

**Decided (2026-12-07):** the public site is open to everyone. Cloudflare Access protects only `/admin*`.

**Scaffolded:** `src/pages/admin/index.astro` is an on-demand route using `@astrojs/cloudflare`, with `prerender = false`. It verifies the Access JWT in `src/lib/access.ts` and fails closed if `ACCESS_TEAM_DOMAIN`/`ACCESS_AUD` aren't set. It currently lists drafts and shows a disabled "Submit a find" form.

Setup steps (one-time, in the Cloudflare dashboard):
1. Zero Trust → Access → Applications → add a self-hosted app for `<domain>/admin*` (and the `*.workers.dev` hostname), with a policy that allows only your email.
2. Copy the team domain (`https://<team>.cloudflareaccess.com`) and the app's AUD tag into `vars` in `wrangler.jsonc`.

**Decided (2026-12-07): submitting a find is git-only.** An agent writes a Markdown entry to the `finds` collection (`src/content/finds/<id>.md`, frontmatter plus summary and notes in the body), plus the thread that references it, then commits and pushes. There's no D1 or KV until one is actually needed. `/admin` lists finds that don't have a thread yet.

Access app (2026-12-07): `interests.05152024.xyz/admin*`, open to the owner or an Access **service token**. Team domain: `https://muddy-shadow-8cbf.cloudflareaccess.com`. `src/lib/access.ts` accepts both: email for users, `common_name` for service tokens.

**Later:**
- **Private posts**: add `visibility: public | private` to the schema. Private threads are excluded from public routes and listed only in `/admin`. Because content is bundled into the Worker at build time, private content is never served statically.
- Editing drafts or publishing them from `/admin`, which depends on the backend choice above.

## Build phases

**Status (2026-12-10):** phases 1–8 are done. The site is live at https://interests.05152024.xyz with real finds, `/admin` behind Access, and push-to-deploy through GitHub Actions. The seed sample threads were deleted on 2026-12-10. Since then: X, Bluesky and Reddit embeds, SEO (meta, JSON-LD, sitemap, robots.txt), cache and security headers, and Claude Code guardrails (an `.env` deny rule and a check-before-commit hook).

1. **Scaffold**: `npm create astro@latest` (minimal, TypeScript strict), `npx astro add tailwind`, Fontsource fonts, tokens in `src/styles/global.css` (`@theme` plus CSS variables), `cn()` util.
2. **Schema and seed data**: `content.config.ts` as above, plus 3–4 hand-written sample threads covering every `style` and `kind`.
3. **UI primitives**: Button, Card, Badge, Separator, Pagination, plus a `/styleguide` page to eyeball them in both themes.
4. **Feed**: `[...page].astro`, `ThreadCard`, `Post` text rendering (autolink and trailing-URL stripping).
5. **OG pipeline**: `scripts/fetch-og.ts`, `og.json`, `LinkCard`/`SourceCard` with fallbacks.
6. **Permalinks, tags and RSS.**
7. **Agent handoff**: `AGENTS.md` (a tool-agnostic agent guide at the repo root, which Codex, Gemini and others read) and the Claude Code skill `.claude/skills/add-thread/`. *(Written ahead of the scaffold; update them if the implementation changes.)*
7b. **Share images**: `og.png` endpoints with Satori.
8. **Deploy**: see [Hosting & publishing](#hosting--publishing).
9. **Later**: `/admin` for drafts and private posts (see above), the branching/PR workflow (see below), Pagefind search, a "currently reading" strip, and webmentions.

## Hosting & publishing

**Decided (2026-12-07): Cloudflare Workers with Static Assets.** The site is fully prerendered, so it doesn't need the `@astrojs/cloudflare` adapter and has no Worker code (no `main`). We don't use Pages, because Cloudflare now points new projects to Workers.

```jsonc
// wrangler.jsonc
{
  "name": "interesting-finds",
  "compatibility_date": "2026-12-07",
  "assets": { "directory": "./dist", "not_found_handling": "404-page" }
}
```

- Deploy: **GitHub Actions** (`.github/workflows/deploy.yml`, decided 2026-12-07). Every push to `main` runs `npm ci`, `npm run check`, `npm run build` and `wrangler deploy`. It uses the repo secret `CLOUDFLARE_API_TOKEN` (an "Edit Cloudflare Workers" token) and the repo variable `CLOUDFLARE_ACCOUNT_ID`. Workers Builds isn't used. Manual fallback: `npm run deploy`.
- Custom domain **interests.05152024.xyz** (decided 2026-12-07), attached through `routes[].custom_domain` in `wrangler.jsonc`. `workers_dev` and `preview_urls` are off, so the custom domain is the only public hostname. Set `site` in `astro.config.mjs` to match, for RSS and canonical URLs.
- **Zero Trust (Cloudflare Access)** protects anything owner-only: the `*.workers.dev` / preview URLs, and any future `/admin` or authoring UI. The public feed stays open unless we decide otherwise. Access sits in front of the Worker, so the site itself needs no auth code.

**Decided (2026-12-07): agents commit straight to `main`.** Each new find is one commit (`find: <id>`) with the find, its thread and the updated preview caches (`src/data/*.json`, `public/og/` etc.). A push to `main` triggers a deploy.

**Decided (2026-12-15): unattended agents open PRs; the user merges.** Interactive sessions still commit to `main`. `.github/workflows/add-find.yml` is a `workflow_dispatch` action (inputs: `url`, `take`) that runs Claude Code, which writes the find and thread on a `find/<id>` branch and opens a PR. `.github/workflows/check.yml` runs `npm run check` and `npm run build` on every PR. Merging deploys through the existing workflow. Needs the repo secret `ANTHROPIC_API_KEY`. PRs opened with the default `GITHUB_TOKEN` don't trigger other workflows, so the check won't start automatically on them; use a PAT or GitHub App token for the action, or run the check manually, if you want it required. Preview deploys behind Access are still not set up.

**Search (2026-12-15).** Pagefind indexes the built HTML: `npm run build` runs `pagefind --site dist/client` after `astro build`, and `/search/` loads the default UI. Only permalinks (`data-pagefind-body` in `src/pages/t/[id].astro`) are indexed, so a result covers the thread, summary, highlights and notes. It doesn't exist in `npm run dev`; use `npm run preview`.

## Later (noted, not scheduled)

- Preview deploys for agent PRs behind Access; `/admin` list of open find PRs (needs a GitHub token in the Worker)
- Private posts, and editing or publishing drafts from `/admin`
- D1/KV only if git-based submission stops scaling
- A "currently reading" strip, webmentions
- Move `public/og/` to R2 if it grows past about 100 MB

## Open decisions

- **Comments or replies**: none for now; maybe webmentions later.
