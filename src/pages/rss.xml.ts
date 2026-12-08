import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedThreads, threadTitle } from '../lib/threads';

export async function GET(context: APIContext) {
  const threads = await getPublishedThreads();
  return rss({
    title: 'Interesting Finds',
    description: 'An auto-generated feed of what I’m reading and watching.',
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
