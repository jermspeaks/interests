// Pure helpers shared by the site and scripts/fetch-og.ts (keep free of Astro imports).

const X_HOSTS = new Set(['x.com', 'twitter.com']);

const TRACKING_PARAMS = /^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$|ref$|ref_src$|share_id$|rdt$)/;

/** Canonical cache key for a URL: drops fragment and tracking params, lowercases host. */
export function normalizeUrl(raw: string): string {
  try {
    const u = new URL(raw);
    u.hash = '';
    u.hostname = u.hostname.toLowerCase();
    const isX = X_HOSTS.has(u.hostname.replace(/^(www|mobile)\./, ''));
    for (const key of [...u.searchParams.keys()]) {
      if (TRACKING_PARAMS.test(key) || (isX && (key === 's' || key === 't'))) u.searchParams.delete(key);
    }
    return u.toString();
  } catch {
    return raw;
  }
}

export function domainOf(raw: string): string {
  try {
    return new URL(raw).hostname.replace(/^www\./, '');
  } catch {
    return raw;
  }
}

/** Matches http(s) URLs; trailing punctuation is trimmed by trimUrl. */
export const URL_RE = /https?:\/\/[^\s<>"']+/g;

export function trimUrl(url: string): string {
  return url.replace(/[).,!?:;'"\]]+$/, '');
}

export function extractUrls(text: string): string[] {
  return [...text.matchAll(URL_RE)].map((m) => trimUrl(m[0]));
}

export function youtubeId(raw: string): string | null {
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return u.pathname.slice(1) || null;
    if (host === 'youtube.com') {
      if (u.pathname === '/watch') return u.searchParams.get('v');
      const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/);
      if (m) return m[1];
    }
  } catch {}
  return null;
}

/** Start offset in seconds from a YouTube `t`/`start` param ("905", "905s", "1h2m3s"). */
export function youtubeStart(raw: string): number | null {
  try {
    const u = new URL(raw);
    const t = u.searchParams.get('t') ?? u.searchParams.get('start');
    if (!t) return null;
    if (/^\d+$/.test(t)) return Number(t) || null;
    const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
    if (!m) return null;
    const secs = Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
    return secs || null;
  } catch {
    return null;
  }
}

/** Privacy-enhanced embed URL for a YouTube link, or null if it isn't one. */
export function youtubeEmbedUrl(raw: string, { autoplay = false } = {}): string | null {
  const id = youtubeId(raw);
  if (!id || !/^[\w-]{6,}$/.test(id)) return null;
  const params = new URLSearchParams({ rel: '0' });
  if (autoplay) params.set('autoplay', '1');
  const start = youtubeStart(raw);
  if (start) params.set('start', String(start));
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
}

/** Status id of an X/Twitter post URL (`x.com/<user>/status/<id>`), or null. */
export function xStatusId(raw: string): string | null {
  try {
    const u = new URL(raw);
    if (!X_HOSTS.has(u.hostname.replace(/^(www|mobile)\./, ''))) return null;
    return u.pathname.match(/^\/(?:[\w]+|i\/web)\/status(?:es)?\/(\d+)/)?.[1] ?? null;
  } catch {
    return null;
  }
}

/** `{ actor, rkey }` of a Bluesky post URL (`bsky.app/profile/<handle-or-did>/post/<rkey>`), or null. */
export function bskyPostRef(raw: string): { actor: string; rkey: string } | null {
  try {
    const u = new URL(raw);
    if (u.hostname.replace(/^www\./, '') !== 'bsky.app') return null;
    const m = u.pathname.match(/^\/profile\/([^/]+)\/post\/([a-z0-9]+)\/?$/i);
    return m ? { actor: decodeURIComponent(m[1]).toLowerCase(), rkey: m[2] } : null;
  } catch {
    return null;
  }
}

/** Cache key in src/data/bsky.json for a Bluesky post URL, or null. */
export function bskyKey(raw: string): string | null {
  const ref = bskyPostRef(raw);
  return ref ? `${ref.actor}/${ref.rkey}` : null;
}

const REDDIT_HOSTS = /^(?:www\.|old\.|new\.|np\.|m\.)?reddit\.com$/;

/** Post id of a Reddit comments URL (`reddit.com/r/<sub>/comments/<id>/…` or `redd.it/<id>`), or null. */
export function redditPostId(raw: string): string | null {
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    if (host === 'redd.it') return u.pathname.match(/^\/([a-z0-9]+)\/?$/i)?.[1]?.toLowerCase() ?? null;
    if (!REDDIT_HOSTS.test(host)) return null;
    return u.pathname.match(/^\/(?:r\/[^/]+\/)?comments\/([a-z0-9]+)/i)?.[1]?.toLowerCase() ?? null;
  } catch {
    return null;
  }
}
