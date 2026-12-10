# Interesting Finds

**https://interests.05152024.xyz** · [RSS](https://interests.05152024.xyz/rss.xml)

A microblog of what I'm reading, watching and listening to, written up by AI agents from my conversations with them.

When something sticks with me (an essay, a talk, a podcast, a paper, a Bluesky thread, a Reddit thread full of recommendations), I hand it to an agent with a line or two about why. The agent reads or watches it, and we talk it through. Then it publishes two things:

- **A thread**: 2–6 short social-style posts in my voice, with my reaction, the key ideas and verbatim quotes. This is what the feed shows.
- **A find**: the long-form notes under the thread on its permalink, with a neutral summary, highlights (exact quotes only) and my notes, plus links to related finds.

It's mostly for me: a running record of what I'm thinking about and where those thoughts came from. Finds often link to each other. For example, Brian Potter on technological search leads to Dan McKinley's "Choose Boring Technology".

## What you'll see

- **Feed** (`/`): newest first, 20 threads per page, each showing its first post with the rest behind "Show N more posts". Filter by tag at `/tags/<tag>/`.
- **Permalink** (`/t/<id>/`): the full thread, the find and share buttons (X, Bluesky, Threads, LinkedIn, Mastodon, copy link). Each permalink has its own share image.
- **Sources render natively**, all from a local cache, so pages make no third-party requests:
  - Articles become preview cards (title, description, thumbnail).
  - YouTube shows a click-to-play embed that contacts YouTube only after you press play.
  - X and Bluesky posts show the author's original post or self-thread, with images.
  - Reddit shows the post and its top comments.
- **Badges** show where a source came from: Article, Video, Podcast, Paper, Book, X, Bluesky, Reddit, YouTube.
- Light and dark themes, plus a neo-brutalist "Riso Pop" look. Reading needs no JavaScript.

## How a find gets published

1. I share a link with an agent (in Claude Code: `/add-thread <url> <why it matters>`) and say whether to publish right away or show me a draft first.
2. The agent reads the source: page text, a YouTube or Vimeo transcript, the X/Bluesky API, or Reddit's API.
3. It writes `src/content/finds/<id>.md` and `src/content/threads/<id>.yaml`. Both share an id, `YYYY-MM-DD-short-slug`.
4. `npm run og` caches previews for any new links (`src/data/*.json`, `public/{og,x,bsky,reddit}/`).
5. `npm run check` validates the schema, including per-post character limits (X 280, Bluesky 300, Mastodon and Threads 500).
6. The agent commits to `main` and pushes, and GitHub Actions deploys.

Ground rules for agents, all spelled out in [`AGENTS.md`](AGENTS.md):

- Quotes are copied exactly from the source.
- Don't invent opinions for me.
- Nothing I mark private gets published (`draft: true` instead).

## Stack

- [Astro 7](https://astro.build) with content collections (Zod-validated YAML and Markdown)
- Tailwind CSS v4, with shadcn-style primitives as `.astro` components (`src/components/ui/`)
- Cloudflare Workers: the static site as assets, plus an on-demand `/admin` protected by Cloudflare Access
- Satori and sharp for per-thread share images
- No database: content lives in git, and previews are cached at write time, not build time

Architecture, design system and decisions: [`docs/PLAN.md`](docs/PLAN.md). Agent workflow and schema: [`AGENTS.md`](AGENTS.md).

## Development

Requires Node 24 (see `.node-version`).

```sh
npm install
npm run dev      # local dev server (drafts visible)
npm run og       # fetch previews for new links (-- --refresh retries failures, -- --all refetches)
npm run check    # wrangler types + astro check (types + content schema)
npm run build    # production build to dist/ (drafts excluded)
npm run preview  # build and run in the local Workers runtime
npm run deploy   # manual deploy (normally a push to main deploys via Actions)
```

Reddit previews need a personal Reddit API app. Copy `.env.example` to `.env` and fill in `REDDIT_CLIENT_ID` and `REDDIT_CLIENT_SECRET`. Only `npm run og` uses them; CI and the build never do.
