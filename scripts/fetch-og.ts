// Fetch Open Graph metadata for every URL referenced by a thread, download + shrink preview
// images to WebP in public/og/, and record results in src/data/og.json.
// X/Twitter status URLs also get the author's own thread (text, avatar, images) via the
// public fxtwitter API, cached in src/data/x.json with images in public/x/. Bluesky post URLs
// get the same from the public AppView API, cached in src/data/bsky.json and public/bsky/.
// Reddit post URLs get the post and its top comments from the Reddit API (app-only OAuth with
// REDDIT_CLIENT_ID/REDDIT_CLIENT_SECRET from .env), cached in src/data/reddit.json and public/reddit/.
//
//   npm run og               fetch URLs not yet in the cache
//   npm run og -- --refresh  also retry failed entries and refresh entries older than 30 days
//   npm run og -- --all      refetch everything
//
// Runs on Node >= 24 (native TypeScript type-stripping); no build step.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';
import { bskyKey, bskyPostRef, extractUrls, redditPostId, normalizeUrl, xStatusId, youtubeId } from '../src/lib/url.ts';
import type { XPost, XThread } from '../src/lib/x-types.ts';
import type { RedditComment, RedditThread } from '../src/lib/reddit-types.ts';

const ROOT = new URL('..', import.meta.url).pathname;
const THREADS_DIR = join(ROOT, 'src/content/threads');
const FINDS_DIR = join(ROOT, 'src/content/finds');
const CACHE_FILE = join(ROOT, 'src/data/og.json');
const IMG_DIR = join(ROOT, 'public/og');
const X_FILE = join(ROOT, 'src/data/x.json');
const X_IMG_DIR = join(ROOT, 'public/x');
const BSKY_FILE = join(ROOT, 'src/data/bsky.json');
const BSKY_IMG_DIR = join(ROOT, 'public/bsky');
const BSKY_API = 'https://public.api.bsky.app/xrpc';
const REDDIT_FILE = join(ROOT, 'src/data/reddit.json');
const REDDIT_IMG_DIR = join(ROOT, 'public/reddit');
const REDDIT_ID = process.env.REDDIT_CLIENT_ID?.trim();
const REDDIT_SECRET = process.env.REDDIT_CLIENT_SECRET?.trim();
const REDDIT_UA = process.env.REDDIT_USER_AGENT?.trim() || 'node:interesting-finds:0.1 (personal link previews)';
const REDDIT_TOP_COMMENTS = 12;
const REDDIT_REPLIES = 3;
const REDDIT_DEPTH = 2; // top-level comment + up to 2 levels of replies
const IMG_WIDTH = 480;
const IMG_HEIGHT = 270; // 16:9
const STALE_MS = 30 * 24 * 60 * 60 * 1000;
const UA = 'Mozilla/5.0 (compatible; InterestingFindsBot/0.1; link previews)';

type Entry = {
  title?: string;
  description?: string;
  image?: string | null;
  imageAlt?: string;
  siteName?: string;
  fetchedAt: string;
  status: 'ok' | 'error';
  error?: string;
};

const args = new Set(process.argv.slice(2));
const refreshAll = args.has('--all');
const refresh = args.has('--refresh') || refreshAll;

async function collectUrls(): Promise<Set<string>> {
  const urls = new Set<string>();
  const files = (await readdir(THREADS_DIR, { recursive: true })).filter((f) => /\.ya?ml$/.test(f));
  for (const file of files) {
    let doc;
    try {
      doc = parse(await readFile(join(THREADS_DIR, file), 'utf8'));
    } catch (err) {
      throw new Error(`Invalid YAML in src/content/threads/${file}: ${err instanceof Error ? err.message : err}`);
    }
    if (doc?.source?.url) urls.add(normalizeUrl(doc.source.url));
    for (const post of doc?.posts ?? []) {
      if (post.link) urls.add(normalizeUrl(post.link));
      for (const u of extractUrls(String(post.text ?? ''))) urls.add(normalizeUrl(u));
    }
  }
  // Finds: Markdown with YAML frontmatter.
  const findFiles = (await readdir(FINDS_DIR, { recursive: true }).catch(() => [] as string[])).filter((f) => /\.mdx?$/.test(f));
  for (const file of findFiles) {
    const fm = (await readFile(join(FINDS_DIR, file), 'utf8')).match(/^---\r?\n([\s\S]*?)\r?\n---/);
    let data;
    try {
      data = fm ? parse(fm[1]) : null;
    } catch (err) {
      throw new Error(`Invalid frontmatter in src/content/finds/${file}: ${err instanceof Error ? err.message : err}`);
    }
    if (data?.url) urls.add(normalizeUrl(data.url));
  }
  return urls;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function parseMeta(html: string): Record<string, string> {
  const head = html.slice(0, html.search(/<\/head>/i) + 1 || 200_000);
  const meta: Record<string, string> = {};
  for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
    const attr = (name: string) => tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
    const key = attr('property') ?? attr('name');
    const content = attr('content');
    if (!key || !content) continue;
    const k = (key[2] ?? key[3]).toLowerCase();
    if (!(k in meta)) meta[k] = decodeEntities((content[2] ?? content[3]).trim());
  }
  const title = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (title) meta['<title>'] = decodeEntities(title[1].trim().replace(/\s+/g, ' '));
  return meta;
}

async function fetchWithTimeout(url: string, ms = 15_000): Promise<Response> {
  return fetch(url, {
    headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,image/*;q=0.8,*/*;q=0.5' },
    redirect: 'follow',
    signal: AbortSignal.timeout(ms),
  });
}

async function saveImage(imageUrl: string, key: string): Promise<string | null> {
  try {
    const res = await fetchWithTimeout(imageUrl);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const name = `${createHash('sha1').update(key).digest('hex').slice(0, 12)}.webp`;
    await sharp(buf)
      .resize(IMG_WIDTH, IMG_HEIGHT, { fit: 'cover', position: 'attention', withoutEnlargement: false })
      .webp({ quality: 70, effort: 5 })
      .toFile(join(IMG_DIR, name));
    return `/og/${name}`;
  } catch {
    return null;
  }
}

const hash = (s: string) => createHash('sha1').update(s).digest('hex').slice(0, 12);

/** Download a social post image into public/<dir>/ as WebP, fitting inside `max` px. */
async function saveSocialImage(src: string, dir: 'x' | 'bsky' | 'reddit', max: number, square = false): Promise<{ src: string; width: number; height: number } | null> {
  try {
    const res = await fetchWithTimeout(src);
    if (!res.ok) return null;
    const name = `${hash(src)}.webp`;
    const info = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(max, max, { fit: square ? 'cover' : 'inside', withoutEnlargement: true })
      .webp({ quality: 75, effort: 5 })
      .toFile(join(ROOT, 'public', dir, name));
    return { src: `/${dir}/${name}`, width: info.width, height: info.height };
  } catch {
    return null;
  }
}

const saveXImage = async (src: string, max: number, square = false) => (await saveSocialImage(src, 'x', max, square))?.src ?? null;

/** The author's own thread containing a status, oldest first (fxtwitter v2 API). */
async function fetchXThread(id: string, url: string): Promise<XThread> {
  const res = await fetch(`https://api.fxtwitter.com/2/thread/${id}`, {
    headers: { 'user-agent': UA, accept: 'application/json' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`fxtwitter HTTP ${res.status}`);
  const data = (await res.json()) as { status?: any; thread?: any[] };
  const status = data.status;
  if (!status) throw new Error('fxtwitter: no status in response');
  const author = status.author;
  const raw = ((data.thread ?? [status]) as any[])
    .filter((p) => p.author?.id === author.id)
    .sort((a, b) => a.created_timestamp - b.created_timestamp);

  const posts: XPost[] = [];
  for (const p of raw) {
    const images: XPost['images'] = [];
    for (const m of p.media?.all ?? []) {
      const isVideo = m.type === 'video' || m.type === 'gif';
      const src = isVideo ? m.thumbnail_url : m.url;
      if (!src) continue;
      const saved = await saveXImage(src, 1000);
      if (saved) images.push({ src: saved, width: m.width, height: m.height, alt: m.altText ?? undefined, video: isVideo || undefined });
    }
    posts.push({ id: String(p.id), text: String(p.text ?? ''), date: new Date(p.created_timestamp * 1000).toISOString(), images });
  }
  return {
    url,
    author: {
      name: author.name,
      handle: author.screen_name,
      avatar: author.avatar_url ? await saveXImage(author.avatar_url.replace(/_normal\./, '_200x200.'), 96, true) : null,
    },
    posts,
    fetchedAt: new Date().toISOString(),
  };
}

const xCache: Record<string, XThread> = JSON.parse(await readFile(X_FILE, 'utf8').catch(() => '{}'));
const bskyCache: Record<string, XThread> = JSON.parse(await readFile(BSKY_FILE, 'utf8').catch(() => '{}'));

async function bskyGet(method: string, params: Record<string, string>): Promise<any> {
  const res = await fetch(`${BSKY_API}/${method}?${new URLSearchParams(params)}`, {
    headers: { 'user-agent': UA, accept: 'application/json' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`bsky ${method} HTTP ${res.status}`);
  return res.json();
}

const redditCache: Record<string, RedditThread> = JSON.parse(await readFile(REDDIT_FILE, 'utf8').catch(() => '{}'));
let redditToken: Promise<string> | undefined;

/** App-only (read-only, no user login) OAuth token for the Reddit API. */
function getRedditToken(): Promise<string> {
  redditToken ??= (async () => {
    const res = await fetch('https://www.reddit.com/api/v1/access_token', {
      method: 'POST',
      headers: {
        authorization: `Basic ${Buffer.from(`${REDDIT_ID}:${REDDIT_SECRET}`).toString('base64')}`,
        'content-type': 'application/x-www-form-urlencoded',
        'user-agent': REDDIT_UA,
      },
      body: 'grant_type=client_credentials',
      signal: AbortSignal.timeout(20_000),
    });
    const data = (await res.json().catch(() => ({}))) as { access_token?: string; error?: string };
    if (!res.ok || !data.access_token) throw new Error(`reddit token HTTP ${res.status}${data.error ? ` (${data.error})` : ''}; check REDDIT_CLIENT_ID/REDDIT_CLIENT_SECRET`);
    return data.access_token;
  })();
  return redditToken;
}

/** Reddit Markdown → plain text that PostText can autolink. */
function redditText(md: string): string {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // inline images/GIFs (e.g. ![gif](giphy|id)) don't survive as text
    .replace(/\[([^\]]+)\]\((\S+?)\)/g, (_, label: string, href: string) => (label === href ? href : `${label} (${href})`))
    .replace(/(\*\*|__|~~)(.+?)\1/g, '$2')
    .replace(/\\([\\`*_{}\[\]()#+\-.!>~|])/g, '$1')
    .replace(/&#x200B;/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const GONE = new Set(['[deleted]', '[removed]']);

function redditComments(listing: any, op: string, depth: number, limit: number): RedditComment[] {
  const out: RedditComment[] = [];
  for (const child of (listing?.data?.children ?? []) as any[]) {
    if (out.length >= limit) break;
    const c = child.data;
    if (child.kind !== 't1' || GONE.has(c.body) || (c.stickied && c.distinguished === 'moderator')) continue;
    out.push({
      id: c.id,
      author: c.author,
      text: redditText(c.body ?? ''),
      date: new Date(c.created_utc * 1000).toISOString(),
      score: c.score ?? 0,
      op: (c.author === op && c.author !== '[deleted]') || undefined,
      replies: depth < REDDIT_DEPTH ? redditComments(c.replies, op, depth + 1, REDDIT_REPLIES) : [],
    });
  }
  return out;
}

/** A Reddit post plus its top comments (by score), a couple of replies deep. */
async function fetchRedditThread(id: string): Promise<RedditThread> {
  const token = await getRedditToken();
  const res = await fetch(`https://oauth.reddit.com/comments/${id}?${new URLSearchParams({ sort: 'top', limit: '60', depth: String(REDDIT_DEPTH + 1), raw_json: '1' })}`, {
    headers: { authorization: `Bearer ${token}`, 'user-agent': REDDIT_UA, accept: 'application/json' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`reddit HTTP ${res.status}`);
  const [postListing, commentListing] = (await res.json()) as any[];
  const p = postListing?.data?.children?.[0]?.data;
  if (!p) throw new Error('reddit: post not found');

  const imageSrcs: { src: string; alt?: string }[] = [];
  if (p.is_gallery && p.media_metadata) {
    for (const item of (p.gallery_data?.items ?? []) as any[]) {
      const m = p.media_metadata[item.media_id];
      if (m?.s?.u) imageSrcs.push({ src: m.s.u, alt: item.caption || undefined });
    }
  } else if (p.preview?.images?.[0]?.source?.url) {
    imageSrcs.push({ src: p.preview.images[0].source.url });
  }
  const images: RedditThread['images'] = [];
  for (const img of imageSrcs.slice(0, 4)) {
    const saved = await saveSocialImage(img.src, 'reddit', 1000);
    if (saved) images.push({ ...saved, alt: img.alt });
  }

  return {
    url: `https://www.reddit.com${p.permalink}`,
    id: p.id,
    subreddit: p.subreddit,
    title: p.title,
    author: p.author,
    text: GONE.has(p.selftext) ? '' : redditText(p.selftext ?? ''),
    link: p.is_self ? undefined : p.url_overridden_by_dest ?? p.url,
    date: new Date(p.created_utc * 1000).toISOString(),
    score: p.score ?? 0,
    numComments: p.num_comments ?? 0,
    images,
    comments: redditComments(commentListing, p.author, 0, REDDIT_TOP_COMMENTS),
    fetchedAt: new Date().toISOString(),
  };
}

/** Post text with link facets expanded (Bluesky shortens long URLs in the visible text). */
function bskyText(record: any): string {
  const text = String(record?.text ?? '');
  const links = ((record?.facets ?? []) as any[])
    .map((f) => ({ start: f.index?.byteStart, end: f.index?.byteEnd, uri: f.features?.find((x: any) => x.$type === 'app.bsky.richtext.facet#link')?.uri }))
    .filter((f) => f.uri && Number.isInteger(f.start) && Number.isInteger(f.end))
    .sort((a, b) => b.start - a.start);
  let bytes = Buffer.from(text, 'utf8');
  for (const f of links) bytes = Buffer.concat([bytes.subarray(0, f.start), Buffer.from(f.uri, 'utf8'), bytes.subarray(f.end)]);
  return bytes.toString('utf8');
}

/** The author's own Bluesky thread containing a post, oldest first (public AppView API). */
async function fetchBskyThread(url: string): Promise<XThread> {
  const ref = bskyPostRef(url)!;
  const did = ref.actor.startsWith('did:') ? ref.actor : (await bskyGet('com.atproto.identity.resolveHandle', { handle: ref.actor })).did;
  const data = await bskyGet('app.bsky.feed.getPostThread', { uri: `at://${did}/app.bsky.feed.post/${ref.rkey}`, depth: '100', parentHeight: '100' });
  const node = data.thread;
  if (node?.$type !== 'app.bsky.feed.defs#threadViewPost') throw new Error('bsky: post not found or blocked');
  const mine = (n: any) => n?.$type === 'app.bsky.feed.defs#threadViewPost' && n.post.author.did === did;

  const chain: any[] = [];
  for (let n = node.parent; mine(n); n = n.parent) chain.unshift(n.post); // the author's earlier posts
  chain.push(node.post);
  for (let n = node; n; ) { // the author's replies to themself, earliest first
    n = ((n.replies ?? []) as any[]).filter(mine).sort((a, b) => a.post.indexedAt.localeCompare(b.post.indexedAt))[0];
    if (n) chain.push(n.post);
  }

  const posts: XPost[] = [];
  for (const p of chain) {
    let text = bskyText(p.record);
    const embed = p.embed?.media ?? p.embed; // recordWithMedia wraps images/video
    const images: XPost['images'] = [];
    const media: { src?: string; alt?: string; video?: boolean }[] =
      embed?.$type === 'app.bsky.embed.images#view'
        ? embed.images.map((i: any) => ({ src: i.fullsize, alt: i.alt || undefined }))
        : embed?.$type === 'app.bsky.embed.video#view'
          ? [{ src: embed.thumbnail, alt: embed.alt || undefined, video: true }]
          : [];
    for (const m of media) {
      const saved = m.src ? await saveSocialImage(m.src, 'bsky', 1000) : null;
      if (saved) images.push({ ...saved, alt: m.alt, video: m.video });
    }
    const ext = embed?.$type === 'app.bsky.embed.external#view' ? embed.external?.uri : undefined;
    if (ext && !text.includes(ext)) text = `${text}\n${ext}`.trim();
    posts.push({ id: p.uri.split('/').pop(), text, date: new Date(p.record?.createdAt ?? p.indexedAt).toISOString(), images });
  }
  const author = node.post.author;
  return {
    url,
    platform: 'bluesky',
    author: {
      name: author.displayName || author.handle,
      handle: author.handle,
      avatar: author.avatar ? ((await saveSocialImage(author.avatar, 'bsky', 96, true))?.src ?? null) : null,
    },
    posts,
    fetchedAt: new Date().toISOString(),
  };
}

async function fetchEntry(url: string): Promise<Entry> {
  const xid = xStatusId(url);
  if (xid) {
    const fetchedAt = new Date().toISOString();
    try {
      const t = await fetchXThread(xid, url);
      xCache[xid] = t;
      const first = t.posts.find((p) => p.id === xid) ?? t.posts[0];
      return {
        title: `${t.author.name} (@${t.author.handle})`,
        description: first?.text.slice(0, 300),
        image: first?.images[0]?.src ?? null,
        siteName: 'X',
        fetchedAt,
        status: 'ok',
      };
    } catch (err) {
      return { fetchedAt, status: 'error', error: err instanceof Error ? err.message : String(err), image: null };
    }
  }

  const rid = redditPostId(url);
  if (rid) {
    const fetchedAt = new Date().toISOString();
    try {
      const t = await fetchRedditThread(rid);
      redditCache[rid] = t;
      return {
        title: t.title,
        description: (t.text || t.comments[0]?.text || '').slice(0, 300) || undefined,
        image: t.images[0]?.src ?? null,
        siteName: `Reddit · r/${t.subreddit}`,
        fetchedAt,
        status: 'ok',
      };
    } catch (err) {
      return { fetchedAt, status: 'error', error: err instanceof Error ? err.message : String(err), image: null };
    }
  }

  const bkey = bskyKey(url);
  if (bkey) {
    const fetchedAt = new Date().toISOString();
    try {
      const t = await fetchBskyThread(url);
      bskyCache[bkey] = t;
      const first = t.posts.find((p) => p.id === bskyPostRef(url)?.rkey) ?? t.posts[0];
      return {
        title: `${t.author.name} (@${t.author.handle})`,
        description: first?.text.slice(0, 300),
        image: first?.images[0]?.src ?? null,
        siteName: 'Bluesky',
        fetchedAt,
        status: 'ok',
      };
    } catch (err) {
      return { fetchedAt, status: 'error', error: err instanceof Error ? err.message : String(err), image: null };
    }
  }

  const fetchedAt = new Date().toISOString();
  try {
    const res = await fetchWithTimeout(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get('content-type') ?? '';
    const meta = type.includes('html') ? parseMeta(await res.text()) : {};

    let imageSrc = meta['og:image'] ?? meta['og:image:url'] ?? meta['twitter:image'] ?? meta['twitter:image:src'];
    const yt = youtubeId(url);
    if (!imageSrc && yt) imageSrc = `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`;
    const image = imageSrc ? await saveImage(new URL(imageSrc, res.url).toString(), url) : null;

    let description: string | undefined = meta['og:description'] ?? meta['twitter:description'] ?? meta['description'];
    // Platform boilerplate is worse than nothing.
    if (description && /^Enjoy the videos and music you love/.test(description)) description = undefined;

    return {
      title: meta['og:title'] ?? meta['twitter:title'] ?? meta['<title>'],
      description,
      image,
      imageAlt: meta['og:image:alt'] ?? meta['twitter:image:alt'],
      siteName: meta['og:site_name'],
      fetchedAt,
      status: 'ok',
    };
  } catch (err) {
    return { fetchedAt, status: 'error', error: err instanceof Error ? err.message : String(err), image: null };
  }
}

async function main() {
  await mkdir(IMG_DIR, { recursive: true });
  await mkdir(X_IMG_DIR, { recursive: true });
  await mkdir(BSKY_IMG_DIR, { recursive: true });
  await mkdir(REDDIT_IMG_DIR, { recursive: true });
  const cache: Record<string, Entry> = JSON.parse(await readFile(CACHE_FILE, 'utf8').catch(() => '{}'));
  const urls = await collectUrls();

  const skippedReddit: string[] = [];
  const todo = [...urls].filter((u) => {
    const e = cache[u];
    const rid = redditPostId(u);
    if (rid && !(REDDIT_ID && REDDIT_SECRET)) {
      if (!redditCache[rid]) skippedReddit.push(u);
      return false;
    }
    if (rid && e?.status === 'ok' && !redditCache[rid]) return true;
    if (!e || refreshAll) return true;
    const xid = xStatusId(u);
    if (xid && e.status === 'ok' && !xCache[xid]) return true;
    const bkey = bskyKey(u);
    if (bkey && e.status === 'ok' && !bskyCache[bkey]) return true;
    if (!refresh) return false;
    return e.status === 'error' || Date.now() - Date.parse(e.fetchedAt) > STALE_MS;
  });

  console.log(`${urls.size} URLs referenced, ${todo.length} to fetch`);
  for (const u of skippedReddit) console.warn(`! ${u} skipped: set REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET in .env (see .env.example)`);
  // Small concurrency so we stay polite.
  const queue = [...todo];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let u = queue.shift(); u; u = queue.shift()) {
        const entry = await fetchEntry(u);
        cache[u] = entry;
        console.log(`${entry.status === 'ok' ? '✓' : '✗'} ${u}${entry.error ? ` (${entry.error})` : ''}${entry.image ? '' : ' [no image]'}`);
      }
    }),
  );

  const sorted = Object.fromEntries(Object.entries(cache).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(CACHE_FILE, `${JSON.stringify(sorted, null, 2)}\n`);
  const xSorted = Object.fromEntries(Object.entries(xCache).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(X_FILE, `${JSON.stringify(xSorted, null, 2)}\n`);
  const bskySorted = Object.fromEntries(Object.entries(bskyCache).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(BSKY_FILE, `${JSON.stringify(bskySorted, null, 2)}\n`);
  const redditSorted = Object.fromEntries(Object.entries(redditCache).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(REDDIT_FILE, `${JSON.stringify(redditSorted, null, 2)}\n`);
}

await main();
