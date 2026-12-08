import type { APIContext, GetStaticPaths } from 'astro';
import { renderShareImage } from '../../../lib/share-image';
import { getPublishedThreads, type Thread } from '../../../lib/threads';
import { STYLE_META } from '../../../lib/styles';
import { domainOf, URL_RE } from '../../../lib/url';
import { formatDate } from '../../../lib/utils';

export const getStaticPaths = (async () => {
  return (await getPublishedThreads()).map((thread) => ({ params: { id: thread.id }, props: { thread } }));
}) satisfies GetStaticPaths;

export async function GET({ props }: APIContext<{ thread: Thread }>) {
  const { data } = props.thread;
  const meta = STYLE_META[data.style];
  const png = await renderShareImage({
    text: data.title ?? data.posts[0].text.replace(URL_RE, '').trim(),
    badge: { label: meta.label, color: meta.hex },
    footer: `${domainOf(data.source.url)} · ${formatDate(data.date)}`,
  });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
