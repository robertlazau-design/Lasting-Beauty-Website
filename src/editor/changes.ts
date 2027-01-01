/// <reference types="vite/client" />

/** Where the finished list goes. Set in Vercel, not here. Without it, her email opens with "To" left blank. */
const SEND_TO = import.meta.env.VITE_EDIT_SEND_TO ?? '';
export const HAS_ADDRESS = SEND_TO !== '';

export interface Spot {
  kind: 'text' | 'photo' | 'link';
  /** Route the spot is on, e.g. "/gallery" */
  page: string;
  /** Heading above it, to help find it */
  section: string;
  /** The wording just before it. Tells Monday's "Closed" from Sunday's. */
  near: string;
  /** The wording, or a photo or link's description */
  original: string;
  /** Photo file or link address */
  src?: string;
}

export interface Change extends Spot {
  /** New wording. Empty means "take this out". Same as the original when there's only a note. */
  value: string;
  note: string;
}

export interface Saved {
  changes: Change[];
  /** Anything that isn't about one spot */
  other: string;
}

const KEY = 'lb_client_edits';

export function load(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '');
    if (Array.isArray(saved?.changes)) return { changes: saved.changes, other: String(saved.other ?? '') };
  } catch {
    /* nothing saved yet */
  }
  return { changes: [], other: '' };
}

/** False when the browser won't store anything (some private tabs), so she can be told. */
export function save(saved: Saved): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
    return true;
  } catch {
    return false;
  }
}

export const sameSpot = (a: Spot, b: Spot) =>
  a.kind === b.kind && a.page === b.page && a.near === b.near && a.original === b.original && a.src === b.src;

const PAGES: Record<string, string> = { '/': 'Home page', '/gallery': 'Gallery page', '/about': 'About page' };
export const pageName = (page: string) => PAGES[page] ?? page;

const short = (text: string, max = 60) => (text.length > max ? `${text.slice(0, max).trimEnd()}...` : text);

export function groupByPage(changes: Change[]): [string, Change[]][] {
  const pages = new Map<string, Change[]>();
  for (const c of changes) pages.set(c.page, [...(pages.get(c.page) ?? []), c]);
  return [...pages];
}

/** The list Robert gets, as plain text that reads fine in an email or a text message. */
export function toMessage({ changes, other }: Saved): string {
  const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const lines = ['Lasting Beauty website edits', `${changes.length} ${changes.length === 1 ? 'change' : 'changes'}, ${date}`];
  let n = 0;
  for (const [page, list] of groupByPage(changes)) {
    lines.push('', pageName(page).toUpperCase());
    for (const c of list) {
      n += 1;
      if (c.kind === 'text') {
        lines.push('', `${n}. ${c.section}${c.near ? `, after "${short(c.near)}"` : ''}`, `Now: ${c.original}`);
        if (c.value !== c.original) lines.push(`Change to: ${c.value || '(take this out)'}`);
      } else {
        lines.push('', `${n}. ${c.section}, ${c.kind}: ${c.original}`, `${c.kind === 'photo' ? 'File' : 'Goes to'}: ${c.src}`);
      }
      if (c.note) lines.push(`Note: ${c.note}`);
    }
  }
  if (other.trim()) lines.push('', 'ANYTHING ELSE', other.trim());
  return lines.join('\n');
}

/** Windows drops email links past about 2,000 characters, so a long list gets pasted in there instead. */
export function toEmailLink(message: string): string {
  const link = (body: string) =>
    `mailto:${SEND_TO}?subject=${encodeURIComponent('Lasting Beauty website edits')}&body=${encodeURIComponent(body)}`;
  const full = link(message);
  const limit = /Windows/.test(navigator.userAgent) ? 1900 : 12000;
  return full.length <= limit ? full : link('My list is copied. Paste it here:\n\n');
}
