import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { extractUrls, trimUrl, URL_RE } from './url';

export type Thread = CollectionEntry<'threads'>;
export type Find = CollectionEntry<'finds'>;
export type Post = Thread['data']['posts'][number];

export const PAGE_SIZE = 20;

const byNewest = (a: Thread, b: Thread) =>
  b.data.date.valueOf() - a.data.date.valueOf() || b.id.localeCompare(a.id);

/** Public threads, newest first. Drafts are visible in `astro dev` only. */
export async function getPublishedThreads(): Promise<Thread[]> {
  const all = await getCollection('threads', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort(byNewest);
}

/** Every thread including drafts (admin). */
export async function getAllThreads(): Promise<Thread[]> {
  return (await getCollection('threads')).sort(byNewest);
}

export async function getFind(thread: Thread): Promise<Find | undefined> {
  return thread.data.find ? getEntry(thread.data.find) : undefined;
}

/** Finds no thread points at yet: the agents' to-do list (shown in /admin). */
export async function getUnthreadedFinds(): Promise<Find[]> {
  const [finds, threads] = await Promise.all([getCollection('finds'), getCollection('threads')]);
  const used = new Set(threads.map((t) => t.data.find?.id).filter(Boolean));
  return finds.filter((f) => !used.has(f.id)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function threadTitle(t: Thread): string {
  if (t.data.title) return t.data.title;
  const first = t.data.posts[0].text.replace(URL_RE, '').trim();
  return first.length > 80 ? `${first.slice(0, 77)}…` : first;
}

export function allTags(threads: Thread[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const t of threads) for (const tag of t.data.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/**
 * Threads most like `thread`, for the "More like this" block on a permalink.
 * Score = shared tags weighted by rarity (a shared `ai` counts for little, a shared `philosophy` for a lot),
 * plus a bonus for the same source author. Ties go to the newest. Threads with no overlap are never returned.
 */
export function getRelatedThreads(thread: Thread, all: Thread[], limit = 3): Thread[] {
  const freq = new Map<string, number>();
  for (const t of all) for (const tag of t.data.tags) freq.set(tag, (freq.get(tag) ?? 0) + 1);
  const mine = new Set(thread.data.tags);
  const author = thread.data.source.author?.trim().toLowerCase();

  return all
    .filter((t) => t.id !== thread.id)
    .map((t) => {
      let score = 0;
      for (const tag of t.data.tags) if (mine.has(tag)) score += 1 / (freq.get(tag) ?? 1);
      const same = author && t.data.source.author?.trim().toLowerCase() === author;
      if (same) score += 1;
      return { t, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || byNewest(a.t, b.t))
    .slice(0, limit)
    .map(({ t }) => t);
}

/** The one URL a post renders as a card: explicit `link`, else first URL in the text. */
export function cardUrl(post: Post): string | undefined {
  return post.link ?? extractUrls(post.text)[0];
}

export type Segment =
  | { type: 'text'; value: string }
  | { type: 'url'; value: string; href: string }
  | { type: 'tag'; value: string; tag: string }
  | { type: 'handle'; value: string };

const TOKEN_RE = /(https?:\/\/[^\s<>"']+)|(^|\s)(#[a-z0-9][\w-]*)|(^|\s)(@[\w.-]+(?:@[\w.-]+)?)/gi;

/**
 * Split post text into renderable segments. If the card URL is the trailing token
 * it is dropped from the text (the card shows it), like the real platforms do.
 */
export function segmentPost(post: Post): Segment[] {
  let text = post.text;
  const card = cardUrl(post);
  if (card && !post.link) {
    const trimmed = text.trimEnd();
    const last = [...trimmed.matchAll(URL_RE)].at(-1);
    if (last && last.index + last[0].length === trimmed.length && trimUrl(last[0]) === card) {
      text = trimmed.slice(0, last.index).trimEnd();
    }
  }

  return segmentText(text);
}

/** Tokenize plain text into text/url/tag/handle segments. */
export function segmentText(text: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN_RE)) {
    const start = m.index ?? 0;
    if (m[1]) {
      const href = trimUrl(m[1]);
      push(out, text.slice(last, start));
      out.push({ type: 'url', value: href.replace(/^https?:\/\/(www\.)?/, ''), href });
      last = start + href.length;
    } else if (m[3]) {
      const lead = m[2] ?? '';
      push(out, text.slice(last, start + lead.length));
      out.push({ type: 'tag', value: m[3], tag: m[3].slice(1).toLowerCase() });
      last = start + lead.length + m[3].length;
    } else if (m[5]) {
      const lead = m[4] ?? '';
      push(out, text.slice(last, start + lead.length));
      out.push({ type: 'handle', value: m[5] });
      last = start + lead.length + m[5].length;
    }
  }
  push(out, text.slice(last));
  return out;
}

function push(out: Segment[], value: string) {
  if (value) out.push({ type: 'text', value });
}
