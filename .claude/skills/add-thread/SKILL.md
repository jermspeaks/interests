---
name: add-thread
description: Submit a find to Interesting Finds. Turns an article, video, podcast or paper the user is reading into a Markdown find (summary + notes) and a social-style YAML thread, fetches link previews, validates, commits and pushes to main. Use when the user shares a link to post, says "add this to finds", "submit a find", "make a thread from this", or similar.
---

# Submit a find to Interesting Finds

Follow `AGENTS.md` at the repo root; it is the source of truth for the schema and rules. This skill is the checklist.

## 1. Gather
- Source URL (required). Ask if it's missing.
- Read or watch the source. Fetch the page or transcript. Don't write from the title alone.
- For YouTube, get the transcript with `yt-dlp --skip-download --ignore-no-formats-error --write-auto-subs --sub-langs "en-orig,en" --sub-format vtt -o v <url>` in the scratchpad (`en-orig` often works when `en` is rate-limited). Auto-captions are imperfect, so say in the find that quotes come from them.
- For X/Twitter, x.com won't load without a login. Fetch the author's thread with `curl -s https://api.fxtwitter.com/2/thread/<status-id>` (posts in `.thread[]`). `npm run og` caches the same thread for display.
- For Bluesky, use the public API: resolve the handle with `com.atproto.identity.resolveHandle`, then `curl -s "https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?uri=at://<did>/app.bsky.feed.post/<rkey>&depth=100"`. Read any images (`embed.images[].fullsize`); if they hold the content and lack alt text, transcribe them into the find.
- For Reddit, use the full `reddit.com/r/<sub>/comments/<id>/…` URL. Write the thread YAML first, run `npm run og` (needs `REDDIT_CLIENT_ID`/`REDDIT_CLIENT_SECRET` in `.env`), then read the post and comments from `src/data/reddit.json`. Never print or read the `.env` values.
- Clean the source URL: for YouTube, keep only `v` (plus `t` if the user wants a start time). Drop `list`, `index` and similar params, since they can reveal private playlists.
- The user's take: use what they said in this conversation. If they gave none, ask one short question ("What stood out?") rather than inventing an opinion for them.

## 2. Draft
- Choose `style` by length and tone (x 280, bluesky 300, mastodon/threads 500 chars per post).
- 2–6 posts in the user's first-person voice. Post 1 must stand alone.
- Add `quote` only for sentences copied **verbatim** from the source.
- Tags: reuse existing ones. List them with `grep -h '^tags' src/content/threads/*.yaml | sort | uniq -c`.
- Find: `src/content/finds/<id>.md`, with Summary, Highlights (verbatim quotes only) and My notes.
- Thread: `src/content/threads/<id>.yaml` with `find: <id>`. Use `|` block scalars for every `text`.
- Use the same `<id>` (`YYYY-MM-DD-short-slug`) for both files.
- Show the user the posts (not the YAML) and ask whether to publish. Skip this step if they already said "just post it".

## 3. Validate
```sh
npm run og
npm run check
```
Fix any schema error (usually a post over the character limit or a YAML quoting problem) and re-run until there are 0 errors.

## 4. Publish
For now, commit directly to `main`:
```sh
git add src/content/finds/<id>.md src/content/threads/<id>.yaml src/data/og.json public/og
git commit -m "find: <id>"
git push
```
Report the permalink: `/t/<id>/`.
