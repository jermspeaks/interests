// Shape of src/data/x.json, shared by scripts/fetch-og.ts and the site (keep free of Astro imports).

export type XPost = {
  id: string;
  text: string;
  date: string; // ISO 8601
  images: { src: string; width: number; height: number; alt?: string; video?: boolean }[];
};

export type XThread = {
  url: string;
  author: { name: string; handle: string; avatar: string | null };
  posts: XPost[];
  fetchedAt: string;
};
