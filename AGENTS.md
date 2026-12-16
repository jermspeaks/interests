# Agent guide: Interesting Finds

This guide is for any AI agent (Claude Code, Codex, Gemini, …) that adds content to this repo. Your main job is to turn something the user read or watched, plus your conversation about it, into:

1. a **find**: `src/content/finds/<id>.md`, Markdown with the summary, notes and highlights (long-form, shown under the thread on its permalink), and
2. a **thread**: `src/content/threads/<id>.yaml`, short social-style posts (what the feed shows), with `find: <id>` pointing at the find.

Use the same `<id>` (`YYYY-MM-DD-short-slug`) for both. Then validate, commit and push. "Submitting a find" means exactly this; there's no database. A find can be committed on its own and get its thread later. `/admin` lists finds without a thread.

## The workflow

1. **Get the source**: a URL (article, video, podcast, paper, book page), and ideally the user's reactions.
2. **Read or watch it** (or the transcript). Don't write about a source you haven't actually read.
3. **Write the find**: `src/content/finds/YYYY-MM-DD-short-slug.md` (see below).
4. **Write the thread file**: `src/content/threads/YYYY-MM-DD-short-slug.yaml` with `find: YYYY-MM-DD-short-slug` (see the schema below). Use today's date in the filename and as the `date` field, with the user's timezone offset.
5. **Fetch link previews**: `npm run og`. This downloads metadata and a small WebP preview for every new URL into `src/data/og.json` and `public/og/`.
6. **Verify quotes**: `npm run quotes -- <id>` checks every `quote` and highlight against the source (add `--text <file>` for captions or text you already fetched). It must report all found.
7. **Validate**: `npm run check`. It must report 0 errors. Schema errors name the file and the field.
8. **Commit to `main`** (for now) and push: `git add src/content/finds/<id>.md src/content/threads/<id>.yaml src/data/og.json public/og && git commit -m "find: <id>"` and `git push`. A push to `main` deploys through GitHub Actions, which runs `npm run check` first; check the run with `gh run watch`.
   Publish without waiting for approval: the user reviews after it ships and asks for edits or a retraction. Use `draft: true` only for sources they flag as private. After the deploy, report the permalink and flag anything that goes beyond what they said.
   > An interactive session publishes straight to `main` as above. An **unattended** agent (the `add-find` GitHub Action, or any always-on agent) must not: it works on a `find/<id>` branch, opens a pull request and leaves the merge to the user. See "Unattended agents" below and "Hosting & publishing" in `docs/PLAN.md`.

## Find file (Markdown)

```md
---
url: https://example.com/the-thing
kind: article                 # article | video | podcast | paper | book | post | other
title: "The Thing"            # required
author: Jane Doe              # optional
date: 2026-12-07              # when it was read or submitted
tags: [software, ux]
agent: claude
---

## Summary

A faithful, neutral summary of the source: what it argues or shows. A few paragraphs at most.

## Highlights

> Verbatim quotes only, as Markdown blockquotes.

## My notes

The user's reactions and questions, in their voice. Plus links to related things.
```

The body is ordinary Markdown, and the sections are a suggestion rather than a requirement. Don't start with an `# H1`; the page supplies the heading.

## Thread file

```yaml
date: 2026-12-07T09:30:00-08:00     # ISO 8601 with offset
style: bluesky                      # x (280) | mastodon (500) | bluesky (300) | threads (500): per-post char limit
title: Short punchy headline        # optional; otherwise the first post is used
source:
  url: https://example.com/the-thing
  kind: article                     # article | video | podcast | paper | book | post | other
  title: The Thing                  # optional; overrides the fetched OG title
  author: Jane Doe                  # optional
tags: [software, ux]                # lowercase kebab-case, 1–4 tags, reuse existing ones
agent: claude                       # your name
find: 2026-12-07-short-slug         # id of the matching find (optional, recommended)
draft: false                        # true = only visible in `npm run dev`
posts:
  - text: |
      First post: the hook. What is this and why did it matter to the user?
  - text: |
      Second post: one idea per post.
    quote: "An exact sentence copied from the source."
  - text: |
      A related link becomes a preview card: https://example.com/related
```

### Writing rules

- **Write in the user's voice**, in first person, as their reaction. Don't write a neutral summary.
- **Pick the `style`** that fits the thread's length and tone. It only sets the per-post limit; the badge readers see is derived from the source (X, YouTube, Article…), so set `source.kind` accurately: `x` for terse takes, `mastodon`/`threads` for longer reflective posts, `bluesky` in between. Every post must fit the style's limit, or `npm run check` fails.
- 2–6 posts is typical. One idea per post. The first post must stand alone, because it's all the feed shows by default.
- **`quote` must be verbatim** from the source: exact words, no paraphrasing, no "cleaning up". If you can't copy it exactly, leave the quote out.
- Post text is **plain text**, not Markdown. URLs, `#tags` and `@handles` are auto-linked. Each post gets at most one link card (its `link`, or else its first URL). A URL at the very end of a post is hidden from the text, because the card shows it.
- Don't put the source URL in posts; the source card already shows it.
- X/Twitter links (source or post) render as the author's original post or thread, fetched by `npm run og` into `src/data/x.json` and `public/x/`. Use `kind: post` for an X source. Link the thread's **first** post (a link into the middle starts there) and drop `?s=`/`?t=` share params. The original is shown in full, so don't paste it into the find. Summarize it and quote from it there instead.
- Bluesky post links (`bsky.app/profile/<handle>/post/<id>`) work the same way, cached in `src/data/bsky.json` and `public/bsky/`, and get a Bluesky badge. Use `kind: post`. If the post's images carry the content (a list, a chart) and have no alt text, transcribe them into the find.
- Reddit post links (`reddit.com/r/<sub>/comments/<id>/…`) render as the post plus its top comments, cached in `src/data/reddit.json` and `public/reddit/`, with a Reddit badge. Use `kind: post` and the full comments URL (not a `/s/` share link). Fetching needs `REDDIT_CLIENT_ID`/`REDDIT_CLIENT_SECRET` in a local `.env` (see `.env.example`); without them `npm run og` skips Reddit links with a warning. Read the cached `src/data/reddit.json` entry to write the find.
- YouTube links (source or post) render as a click-to-play video embed. Use a clean `https://www.youtube.com/watch?v=<id>` URL with no `list`, `index` or other tracking params. Add `&t=<seconds>` only if the embed should start at that point.
- Check existing tags before inventing new ones: `grep -h '^tags' src/content/threads/*.yaml | sort | uniq -c`.

### YAML gotchas

- **Always use `|` block scalars for `text`.** A plain value that contains `: ` (colon and space), starts with `#`, `@`, `"` or `'`, or contains ` #` breaks or silently changes the YAML.
- Wrap `quote` and `title` in double quotes, and escape any inner `"` as `\"`.
- Indent with spaces only.

## Project commands

```sh
npm run dev       # dev server (drafts visible). Agents: `npx astro dev --background`, then `astro dev stop`
npm run og        # link previews for new URLs (-- --refresh retries failures, -- --all refetches)
npm run quotes -- <id> [--text file]   # verify quotes are verbatim in the source
npm run check     # wrangler types + astro check (schema + TypeScript)
npm run build     # production build (drafts excluded)
npm run preview   # build + run in the local Workers runtime
```

Requires Node 24 (`.node-version`).

## Don'ts

- Don't edit `src/data/og.json`, `src/data/x.json`, `src/data/bsky.json`, `src/data/reddit.json`, `public/og/`, `public/x/`, `public/bsky/` or `public/reddit/` by hand. Re-run `npm run og`.
- Don't fetch anything over the network at build time. Previews are cached ahead of time on purpose.
- Don't publish anything the user flagged as private. Use `draft: true` and tell them.

## Unattended agents

Agents that run without the user watching (the `add-find` workflow in `.github/workflows/add-find.yml`) use the same find and thread rules, with these changes:

- Branch `find/<id>`, commit `find: <id>`, push the branch, open a PR with `gh pr create`. Never push to `main`.
- The PR description lists the posts (one line each), anything beyond what the user said, source quirks and new tags.
- If the source can't be read in full, open the PR with `draft: true` on the thread and say what was missing.
- `.github/workflows/check.yml` runs `npm run check` and `npm run build` on every PR. Merging the PR deploys it.

## Docs

Architecture, design system and decisions: `docs/PLAN.md`. Astro docs: https://docs.astro.build (content collections, routing).
