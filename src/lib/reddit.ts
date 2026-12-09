import cache from '../data/reddit.json';
import { redditPostId } from './url';
import type { RedditThread } from './reddit-types';

export type { RedditComment, RedditThread } from './reddit-types';

const threads = cache as unknown as Record<string, RedditThread>;

/** The cached post and top comments for a Reddit URL (filled by `npm run og`). Never hits the network. */
export function getRedditThread(url: string): RedditThread | undefined {
  const id = redditPostId(url);
  return id ? threads[id] : undefined;
}
