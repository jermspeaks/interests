import { renderShareImage } from '../lib/share-image';

export async function GET() {
  const png = await renderShareImage({
    text: 'What I’m reading and watching, written up as threads.',
    footer: 'articles · videos · papers · podcasts',
  });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
