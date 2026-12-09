import { bskyPostRef, redditPostId, xStatusId, youtubeId } from './url';

// Thread "style" = which platform the thread is written like. It only sets the per-post
// character limit; the visible badge describes the *source* (see sourceMeta).
export const THREAD_STYLES = ['x', 'mastodon', 'bluesky', 'threads'] as const;
export type ThreadStyle = (typeof THREAD_STYLES)[number];

export const STYLE_META: Record<ThreadStyle, { label: string; limit: number; accent: 'pink' | 'green' | 'blue' | 'orange'; hex: string }> = {
  x: { label: 'X', limit: 280, accent: 'pink', hex: '#ff6fb5' },
  mastodon: { label: 'Mastodon', limit: 500, accent: 'green', hex: '#3ddc97' },
  bluesky: { label: 'Bluesky', limit: 300, accent: 'blue', hex: '#5aa9ff' },
  threads: { label: 'Threads', limit: 500, accent: 'orange', hex: '#ff8a3d' },
};

// `post` = a social post or thread (X, Bluesky, Mastodon…).
export const SOURCE_KINDS = ['article', 'video', 'podcast', 'paper', 'book', 'post', 'other'] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];
export type Accent = 'primary' | 'pink' | 'blue' | 'green' | 'orange';

export const ACCENT_HEX: Record<Accent, string> = {
  primary: '#ffd23f',
  pink: '#ff6fb5',
  blue: '#5aa9ff',
  green: '#3ddc97',
  orange: '#ff8a3d',
};

const KIND_META: Record<SourceKind, { label: string; accent: Accent }> = {
  article: { label: 'Article', accent: 'blue' },
  video: { label: 'Video', accent: 'pink' },
  podcast: { label: 'Podcast', accent: 'green' },
  paper: { label: 'Paper', accent: 'orange' },
  book: { label: 'Book', accent: 'green' },
  post: { label: 'Post', accent: 'primary' },
  other: { label: 'Link', accent: 'orange' },
};

/** Badge label + color for a thread's source: the platform when we know it, else its kind. */
export function sourceMeta(source: { url: string; kind: SourceKind }): { label: string; accent: Accent; hex: string } {
  const m = xStatusId(source.url)
    ? { label: 'X', accent: 'primary' as const }
    : bskyPostRef(source.url)
      ? { label: 'Bluesky', accent: 'blue' as const }
    : redditPostId(source.url)
      ? { label: 'Reddit', accent: 'orange' as const }
    : youtubeId(source.url)
      ? { label: 'YouTube', accent: 'pink' as const }
      : KIND_META[source.kind];
  return { ...m, hex: ACCENT_HEX[m.accent] };
}
