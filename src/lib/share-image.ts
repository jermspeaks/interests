// Build-time share images (1200x630 PNG) via satori -> sharp. Runs only in prerendered routes
// (astro.config sets prerenderEnvironment: 'node'), so node:fs is fine here.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';

type Node = { type: string; props: { style?: Record<string, unknown>; children?: unknown } & Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({ type, props: { style, children } });

const fontFile = (pkg: string, file: string) => readFile(join(process.cwd(), 'node_modules/@fontsource', pkg, 'files', file));
let fontsPromise: ReturnType<typeof loadFonts> | undefined;
async function loadFonts() {
  const [g400, g700, m700] = await Promise.all([
    fontFile('space-grotesk', 'space-grotesk-latin-400-normal.woff'),
    fontFile('space-grotesk', 'space-grotesk-latin-700-normal.woff'),
    fontFile('space-mono', 'space-mono-latin-700-normal.woff'),
  ]);
  return [
    { name: 'Grotesk', data: g400, weight: 400 as const, style: 'normal' as const },
    { name: 'Grotesk', data: g700, weight: 700 as const, style: 'normal' as const },
    { name: 'Mono', data: m700, weight: 700 as const, style: 'normal' as const },
  ];
}

const INK = '#111111';
const PAPER = '#fff4e0';
const YELLOW = '#ffd23f';

export type ShareImageInput = { text: string; badge?: { label: string; color: string }; footer: string };

export async function renderShareImage({ text, badge, footer }: ShareImageInput): Promise<Buffer> {
  const body = text.length > 180 ? `${text.slice(0, 177).trimEnd()}…` : text;
  const fontSize = body.length > 120 ? 44 : body.length > 60 ? 54 : 64;

  // Card is inset absolutely, leaving room on the right/bottom for the hard shadow.
  const tree = h('div', { width: 1200, height: 630, display: 'flex', position: 'relative', background: PAPER, fontFamily: 'Grotesk' }, [
    h(
      'div',
      {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'absolute',
        top: 36,
        left: 36,
        right: 52,
        bottom: 52,
        background: '#ffffff',
        border: `6px solid ${INK}`,
        boxShadow: `14px 14px 0 0 ${INK}`,
        padding: '44px 52px',
        color: INK,
      },
      [
        h('div', { display: 'flex', alignItems: 'center', gap: 16 }, [
          h('div', { display: 'flex', background: YELLOW, border: `4px solid ${INK}`, padding: '6px 14px', fontSize: 30, fontWeight: 700 }, 'Interesting Finds'),
          ...(badge
            ? [h('div', { display: 'flex', background: badge.color, border: `4px solid ${INK}`, padding: '6px 12px', fontFamily: 'Mono', fontSize: 22, textTransform: 'uppercase' }, badge.label)]
            : []),
        ]),
        h('div', { display: 'flex', fontSize, fontWeight: 700, lineHeight: 1.2, letterSpacing: -1 }, body),
        h('div', { display: 'flex', fontFamily: 'Mono', fontSize: 24, color: '#5b5347' }, footer),
      ],
    ),
  ]);

  fontsPromise ??= loadFonts();
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts: await fontsPromise });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
