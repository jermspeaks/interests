# Interesting Finds

An auto-generated microblog of what I'm reading and watching.

When I read an article or watch a video, I talk it through with my agent(s). They write up the result as a short **thread**, styled after X/Twitter, Mastodon, Threads or Bluesky, and add it to this site. It's mostly for me: a running feed of what I'm thinking about and where those thoughts came from.

## How it works

1. I give an agent an article, video, podcast or paper, plus my reactions.
2. The agent writes one thread file in `src/content/threads/` that follows the schema in [`docs/PLAN.md`](docs/PLAN.md#content-schema).
3. `npm run og` fetches Open Graph metadata for any new links and caches it in `src/data/og.json`.
4. Astro builds a static, paginated feed (20 threads per page). Every link is rendered as a preview card.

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
npm run build    # static build to dist/
npm run check    # wrangler types + astro check (types + content schema)
npm run preview  # build and run in the local Workers runtime
npm run deploy   # build and deploy to Cloudflare Workers
```

Public site is static. `/admin` is rendered on demand and protected by Cloudflare Access.
