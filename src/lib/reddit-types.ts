// Shape of src/data/reddit.json, shared by scripts/fetch-og.ts and the site (keep free of Astro imports).

export type RedditComment = {
  id: string;
  author: string; // "[deleted]" when gone
  text: string; // plain text: Markdown links become "label (url)", emphasis markers stripped
  date: string; // ISO 8601
  score: number;
  op?: boolean; // written by the post's author
  replies: RedditComment[];
};

export type RedditThread = {
  url: string; // canonical https://www.reddit.com/r/<sub>/comments/<id>/<slug>/
  id: string;
  subreddit: string;
  title: string;
  author: string;
  text: string; // self-post body (plain text), empty for link posts
  link?: string; // the linked URL, for link posts
  date: string;
  score: number;
  numComments: number;
  images: { src: string; width: number; height: number; alt?: string }[];
  comments: RedditComment[]; // top comments by score, a few replies deep
  fetchedAt: string;
};
