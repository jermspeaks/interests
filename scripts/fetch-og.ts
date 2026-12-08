// Fetch Open Graph metadata for every URL referenced by a thread, download + shrink preview
// images to WebP in public/og/, and record results in src/data/og.json.
// X/Twitter status URLs also get the author's own thread (text, avatar, images) via the
// public fxtwitter API, cached in src/data/x.json with images in public/x/.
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
import { extractUrls, normalizeUrl, xStatusId, youtubeId } from '../src/lib/url.ts';
import type { XPost, XThread } from '../src/lib/x-types.ts';

const ROOT = new URL('..', import.meta.url).pathname;
const THREADS_DIR = join(ROOT, 'src/content/threads');
const FINDS_DIR = join(ROOT, 'src/content/finds');
const CACHE_FILE = join(ROOT, 'src/data/og.json');
const IMG_DIR = join(ROOT, 'public/og');
const X_FILE = join(ROOT, 'src/data/x.json');
const X_IMG_DIR = join(ROOT, 'public/x');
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

/** Download an X image into public/x/ as WebP, fitting inside `max` px. */
async function saveXImage(src: string, max: number, square = false): Promise<string | null> {
  try {
    const res = await fetchWithTimeout(src);
    if (!res.ok) return null;
    const name = `${hash(src)}.webp`;
    await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(max, max, { fit: square ? 'cover' : 'inside', withoutEnlargement: true })
      .webp({ quality: 75, effort: 5 })
      .toFile(join(X_IMG_DIR, name));
    return `/x/${name}`;
  } catch {
    return null;
  }
}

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
  const cache: Record<string, Entry> = JSON.parse(await readFile(CACHE_FILE, 'utf8').catch(() => '{}'));
  const urls = await collectUrls();

  const todo = [...urls].filter((u) => {
    const e = cache[u];
    if (!e || refreshAll) return true;
    const xid = xStatusId(u);
    if (xid && e.status === 'ok' && !xCache[xid]) return true;
    if (!refresh) return false;
    return e.status === 'error' || Date.now() - Date.parse(e.fetchedAt) > STALE_MS;
  });

  console.log(`${urls.size} URLs referenced, ${todo.length} to fetch`);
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
}

await main();
