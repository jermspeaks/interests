import xCache from '../data/x.json';
import bskyCache from '../data/bsky.json';
import { bskyKey, xStatusId } from './url';
import type { XThread } from './x-types';

export type { SocialPlatform, XPost, XThread } from './x-types';
export { PLATFORM_META } from './x-types';

const xThreads = xCache as unknown as Record<string, XThread>;
const bskyThreads = bskyCache as unknown as Record<string, XThread>;

/** The cached author thread for an X status URL (filled by `npm run og`). Never hits the network. */
export function getXThread(url: string): XThread | undefined {
  const id = xStatusId(url);
  return id ? xThreads[id] : undefined;
}

/** The cached author thread for a Bluesky post URL (filled by `npm run og`). */
export function getBskyThread(url: string): XThread | undefined {
  const key = bskyKey(url);
  return key ? bskyThreads[key] : undefined;
}

/** The cached author thread for any supported social post URL (X or Bluesky). */
export function getSocialThread(url: string): XThread | undefined {
  return getXThread(url) ?? getBskyThread(url);
}
