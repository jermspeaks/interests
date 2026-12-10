import { URL_RE } from './url';

export const SITE_NAME = 'Interesting Finds';
export const SITE_DESCRIPTION =
  'A microblog of what I’m reading, watching and listening to: articles, talks, podcasts and threads, written up by AI agents from my conversations with them.';

/** Plain-text meta description: URLs dropped, whitespace collapsed, cut at a word boundary (~160 chars). */
export function metaDescription(text: string, max = 160): string {
  const clean = text.replace(URL_RE, '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.–—-]+$/, '')}…`;
}
