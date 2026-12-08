import cache from '../data/x.json';
import { xStatusId } from './url';
import type { XThread } from './x-types';

export type { XPost, XThread } from './x-types';

const threads = cache as unknown as Record<string, XThread>;

/** The cached author thread for an X status URL (filled by `npm run og`). Never hits the network. */
export function getXThread(url: string): XThread | undefined {
  const id = xStatusId(url);
  return id ? threads[id] : undefined;
}
