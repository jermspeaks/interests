import cache from '../data/og.json';
import { domainOf, normalizeUrl, youtubeId } from './url';

export type OgEntry = {
  title?: string;
  description?: string;
  image?: string | null;
  imageAlt?: string;
  siteName?: string;
  fetchedAt?: string;
  status: 'ok' | 'error';
};

const entries = cache as Record<string, OgEntry>;

export type LinkPreview = {
  url: string;
  domain: string;
  title?: string;
  description?: string;
  image?: string | null;
  imageAlt?: string;
  siteName?: string;
  isVideo: boolean;
};

/** Never throws, never hits the network; missing data degrades to a domain-only card. */
export function getPreview(url: string): LinkPreview {
  const entry = entries[normalizeUrl(url)];
  const ok = entry?.status === 'ok' ? entry : undefined;
  return {
    url,
    domain: domainOf(url),
    title: ok?.title,
    description: ok?.description,
    image: ok?.image ?? null,
    imageAlt: ok?.imageAlt,
    siteName: ok?.siteName,
    isVideo: youtubeId(url) !== null || /vimeo\.com\/\d+/.test(url),
  };
}
