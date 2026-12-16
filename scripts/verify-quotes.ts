/**
 * Verify that every quote in a thread and every highlight in its find appears verbatim in the source.
 *
 *   npm run quotes -- <id>                  fetch the find's URL (HTML pages only) and check
 *   npm run quotes -- <id> --text file.txt  check against text you already fetched (video captions, PDFs, ...)
 *
 * Whitespace and line wraps are normalized; everything else must match exactly, including curly vs straight
 * apostrophes and quotes. Exits 1 if any quote is missing. It runs at authoring time, not in CI or the build
 * (CI can't reliably fetch sources, and the site never fetches at build time).
 */
import { readFileSync, existsSync } from 'node:fs';
import { parse } from 'yaml';

const [id, flag, file] = process.argv.slice(2);
if (!id || (flag && flag !== '--text') || (flag && !file)) {
  console.error('usage: npm run quotes -- <id> [--text <file>]');
  process.exit(2);
}

const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

const threadPath = `src/content/threads/${id}.yaml`;
const findPath = `src/content/finds/${id}.md`;
if (!existsSync(threadPath) && !existsSync(findPath)) {
  console.error(`No thread or find with id ${id}`);
  process.exit(2);
}

const quotes: { where: string; text: string }[] = [];
let url: string | undefined;

if (existsSync(threadPath)) {
  const t = parse(readFileSync(threadPath, 'utf8'));
  url = t.source?.url;
  (t.posts ?? []).forEach((p: { quote?: string }, i: number) => {
    if (p.quote) quotes.push({ where: `thread post ${i + 1}`, text: p.quote });
  });
}
if (existsSync(findPath)) {
  const md = readFileSync(findPath, 'utf8');
  const m = md.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (m) {
    url ??= parse(m[1]).url;
    // A blockquote is consecutive lines starting with ">"; blank lines separate quotes.
    for (const block of m[2].split(/\n\s*\n/)) {
      const lines = block.split('\n');
      if (lines.every((l) => l.startsWith('>'))) {
        quotes.push({ where: 'find highlight', text: lines.map((l) => l.replace(/^>\s?/, '')).join(' ') });
      }
    }
  }
}

async function sourceText(): Promise<string> {
  if (file) return readFileSync(file, 'utf8');
  if (!url) throw new Error('No source url to fetch; pass --text');
  if (/youtube\.com|youtu\.be/.test(url)) throw new Error('YouTube: fetch captions and pass --text');
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (quote verifier)' }, redirect: 'follow' });
  if (!res.ok) throw new Error(`Fetching ${url} returned ${res.status}; pass --text with the text you read`);
  const html = await res.text();
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#(?:39|x27);/g, "'")
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8216;|&lsquo;/g, '‘')
    .replace(/&#8220;|&ldquo;/g, '“')
    .replace(/&#8221;|&rdquo;/g, '”')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–');
}

let text: string;
try {
  text = norm(await sourceText());
} catch (e) {
  console.error(`✗ ${(e as Error).message}`);
  process.exit(2);
}

let bad = 0;
for (const q of quotes) {
  const ok = text.includes(norm(q.text));
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} ${q.where}: ${norm(q.text).slice(0, 70)}${norm(q.text).length > 70 ? '…' : ''}`);
}
console.log(bad ? `\n${bad} of ${quotes.length} quotes not found verbatim.` : `\nAll ${quotes.length} quotes found verbatim.`);
process.exit(bad ? 1 : 0);
