// Shape of src/data/x.json and src/data/bsky.json, shared by scripts/fetch-og.ts and the
// site (keep free of Astro imports). Despite the name, these types cover any author's own
// social thread: X (fxtwitter API) and Bluesky (public AppView API).

export type SocialPlatform = 'x' | 'bluesky';

export type XPost = {
  id: string; // X status id, or Bluesky record key
  text: string;
  date: string; // ISO 8601
  images: { src: string; width: number; height: number; alt?: string; video?: boolean }[];
};

export type XThread = {
  url: string;
  platform?: SocialPlatform; // absent = 'x' (entries cached before Bluesky support)
  author: { name: string; handle: string; avatar: string | null };
  posts: XPost[];
  fetchedAt: string;
};

export const PLATFORM_META: Record<SocialPlatform, { name: string; profile: (handle: string) => string; post: (handle: string, id: string) => string; hashtag: (tag: string) => string }> = {
  x: {
    name: 'X',
    profile: (h) => `https://x.com/${h}`,
    post: (h, id) => `https://x.com/${h}/status/${id}`,
    hashtag: (t) => `https://x.com/hashtag/${encodeURIComponent(t)}`,
  },
  bluesky: {
    name: 'Bluesky',
    profile: (h) => `https://bsky.app/profile/${h}`,
    post: (h, id) => `https://bsky.app/profile/${h}/post/${id}`,
    hashtag: (t) => `https://bsky.app/hashtag/${encodeURIComponent(t)}`,
  },
};
