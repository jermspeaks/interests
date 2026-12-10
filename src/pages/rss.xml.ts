import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedThreads, threadTitle } from '../lib/threads';
import { SITE_DESCRIPTION } from '../lib/seo';

export async function GET(context: APIContext) {
  const threads = await getPublishedThreads();
  return rss({
    title: 'Interesting Finds',
    description: SITE_DESCRIPTION,
    site: context.site!,
    items: threads.map((t) => ({
      title: threadTitle(t),
      pubDate: t.data.date,
      link: `/t/${t.id}/`,
      categories: t.data.tags,
      description: t.data.posts.map((p) => p.text).join('\n\n'),
    })),
  });
}
