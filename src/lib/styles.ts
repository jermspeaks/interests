// Thread "style" = which platform the thread is written like. Affects char limit + badge color only.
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
