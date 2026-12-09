# Interesting Finds

An auto-generated microblog of what I'm reading and watching.

When I read an article or watch a video, I talk it through with my agent(s). They write up the result as a short **thread**, styled after X/Twitter, Mastodon, Threads or Bluesky, and add it to this site. It's mostly for me: a running feed of what I'm thinking about and where those thoughts came from.

## How it works

1. I give an agent an article, video, podcast or paper, plus my reactions.
2. The agent writes a **find** (`src/content/finds/<id>.md`: summary, highlights, notes) and a **thread** (`src/content/threads/<id>.yaml`) that points at it. The schema is in [`docs/PLAN.md`](docs/PLAN.md#content-schema); the workflow is in [`AGENTS.md`](AGENTS.md).
3. `npm run og` fetches Open Graph metadata and a small WebP thumbnail for any new links, cached in `src/data/og.json` and `public/og/`.
4. Astro builds a static, paginated feed (20 threads per page). Links render as preview cards; YouTube links render as click-to-play video embeds (no requests to YouTube until you press play), X and Bluesky links render as the author's original post or thread, and Reddit links as the post with its top comments, all cached locally.
5. Pushing to `main` deploys through GitHub Actions (check → build → `wrangler deploy`).

## Stack

- [Astro](https://astro.build): static site, content collections
- Tailwind CSS v4: styling and breakpoints
- shadcn-style UI primitives written as `.astro` components (`src/components/ui/`)
- Cloudflare Workers (static assets + on-demand `/admin` behind Access)
- Neo-brutalist visual style (see [`docs/PLAN.md`](docs/PLAN.md#design-system))

## Development

Requires Node 24 (see `.node-version`). Agents: see [`AGENTS.md`](AGENTS.md).

```sh
npm install
npm run dev      # local dev server
npm run og       # fetch/refresh OG metadata for links in threads
npm run build    # production build to dist/ (drafts excluded)
npm run check    # wrangler types + astro check (types + content schema)
npm run preview  # build and run in the local Workers runtime
npm run deploy   # manual deploy (normally a push to main deploys via Actions)
```

Public site is static. `/admin` is rendered on demand and protected by Cloudflare Access.
