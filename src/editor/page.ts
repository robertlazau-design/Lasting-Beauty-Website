import type { Change, Spot } from './changes';

/**
 * Reads and marks up the page that's already on screen. It only changes the words inside
 * existing text nodes and never adds or removes any, so React keeps working underneath.
 */

const OPENABLE = 'a, button, [role="button"], .cursor-pointer';

interface Block {
  el: Element;
  nodes: Text[];
  original: string;
  near: string;
}

/** What each text node said before her edits. */
const seen = new WeakMap<Text, { original: string; shown: string }>();

function originalOf(node: Text): string {
  const known = seen.get(node);
  if (known && known.shown === node.data) return known.original;
  seen.set(node, { original: node.data, shown: node.data }); // new, or the site itself changed it
  return node.data;
}

function show(node: Text, text: string) {
  const original = originalOf(node);
  if (node.data === text) return;
  seen.set(node, { original, shown: text });
  node.data = text;
}

/** The line or paragraph a piece of text belongs to, so a sentence with a link in it stays whole. */
function blockOf(el: Element): Element {
  let at = el;
  while (at.parentElement && ['inline', 'contents'].includes(getComputedStyle(at).display)) at = at.parentElement;
  return at;
}

const site = () => document.getElementById('root')!;

function readBlocks(): Block[] {
  const walker = document.createTreeWalker(site(), NodeFilter.SHOW_TEXT);
  const groups = new Map<Element, Text[]>();
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const parent = node.parentElement;
    if (!parent || parent.closest('svg, script, style, [data-edit-skip]')) continue;
    const el = blockOf(parent);
    groups.set(el, [...(groups.get(el) ?? []), node]);
  }
  const blocks: Block[] = [];
  for (const [el, nodes] of groups) {
    const original = nodes.map(originalOf).join('').trim();
    if (original) blocks.push({ el, nodes, original, near: blocks.at(-1)?.original ?? '' });
  }
  return blocks;
}

const wordsIn = (text: string) => text.match(/\s+|\w+|[^\w\s]/g) ?? [];

/** Puts new wording in place word by word, so links and bold text she didn't touch keep their look. */
function fill(block: Block, value: string) {
  const parts = block.nodes.map(originalOf);
  const before = parts.join('');
  const padStart = before.slice(0, before.length - before.trimStart().length);
  const padEnd = before.slice(before.trimEnd().length);
  const old = parts.flatMap((part, node) => wordsIn(part).map((word) => ({ word, node })));
  const next = wordsIn(padStart + value + padEnd);

  // same[i][j]: how many words still match from old word i and new word j onwards
  const same = Array.from({ length: old.length + 1 }, () => new Array<number>(next.length + 1).fill(0));
  for (let i = old.length - 1; i >= 0; i -= 1) {
    for (let j = next.length - 1; j >= 0; j -= 1) {
      same[i][j] = old[i].word === next[j] ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
    }
  }

  const texts = parts.map(() => '');
  let i = 0;
  let j = 0;
  while (i < old.length || j < next.length) {
    if (i < old.length && j < next.length && old[i].word === next[j]) {
      texts[old[i].node] += next[j];
      i += 1;
      j += 1;
    } else if (j >= next.length || (i < old.length && same[i + 1][j] >= same[i][j + 1])) {
      i += 1; // she took this word out
    } else {
      texts[old[Math.max(0, i - 1)].node] += next[j]; // she added this one
      j += 1;
    }
  }
  block.nodes.forEach((node, n) => show(node, texts[n]));
}

function photoSrc(el: HTMLImageElement | HTMLVideoElement): string {
  const url = new URL(el.currentSrc || el.src, window.location.href);
  return url.origin === window.location.origin ? url.pathname : url.href;
}

/** Shows her changes on the current page. Safe to run as often as the page redraws. */
export function applyChanges(changes: Change[]) {
  const here = changes.filter((c) => c.page === window.location.pathname);
  const blocks = readBlocks();
  for (const block of blocks) {
    const matches = here.filter((c) => c.kind === 'text' && c.original === block.original);
    const change =
      matches.find((c) => c.near === block.near) ??
      // The line above can differ between visits. Fine to ignore when the wording appears only once.
      (blocks.filter((b) => b.original === block.original).length === 1 ? matches[0] : undefined);
    if (change) fill(block, change.value);
    else block.nodes.forEach((n) => show(n, originalOf(n)));
    block.el.setAttribute('data-edit', change ? 'changed' : 'text');
  }
  site()
    .querySelectorAll('img')
    .forEach((img) => {
      const changed = here.some((c) => c.kind === 'photo' && c.src === photoSrc(img));
      img.setAttribute('data-edit', changed ? 'changed' : 'photo');
    });
}

function sectionOf(el: Element): string {
  if (el.closest('nav, header')) return 'Top menu';
  if (el.closest('footer')) return 'Footer';
  let name = 'Top of the page';
  for (const heading of site().querySelectorAll('h1, h2, h3')) {
    if (!(heading.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) break;
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    let text = '';
    while (walker.nextNode()) text += originalOf(walker.currentNode as Text);
    name = text.trim() || name;
  }
  return name;
}

const onScreen = (el: Element) => el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;

function touches(node: Text, x: number, y: number, slack: number): boolean {
  const range = document.createRange();
  range.selectNodeContents(node);
  return [...range.getClientRects()].some(
    (r) => x >= r.left - slack && x <= r.right + slack && y >= r.top - slack && y <= r.bottom + slack,
  );
}

export interface Hit {
  spot: Spot;
  /** Does what the button or link normally does. Missing when it would leave the site. */
  open?: () => void;
  /** The site shows this line in capitals however it's typed */
  capitals?: boolean;
}

/** What she tapped: wording, a photo, or a link out. Null lets the tap work as usual. */
export function hitAt(target: Element, x: number, y: number): Hit | null {
  const openable = target.closest<HTMLElement>(OPENABLE);
  const leaves = openable instanceof HTMLAnchorElement && openable.origin !== window.location.origin;
  const open = openable && !leaves ? () => openable.click() : undefined;
  const page = window.location.pathname;

  const around = blockOf(target);
  const blocks = readBlocks().filter((b) => around.contains(b.el) && onScreen(b.el));
  const block =
    blocks.find((b) => b.nodes.some((n) => touches(n, x, y, 0))) ??
    blocks.find((b) => b.nodes.some((n) => touches(n, x, y, 6)));
  if (block) {
    return {
      spot: { kind: 'text', page, section: sectionOf(block.el), near: block.near, original: block.original },
      open,
      capitals: getComputedStyle(block.el).textTransform === 'uppercase',
    };
  }

  for (const el of document.elementsFromPoint(x, y)) {
    if (el instanceof HTMLImageElement || el instanceof HTMLVideoElement) {
      if (openable && !openable.contains(el)) break; // a button sitting on top of a photo
      const title = openable && readBlocks().find((b) => openable.contains(b.el))?.original;
      const label = el.getAttribute('alt') || title || 'Photo';
      return { spot: { kind: 'photo', page, section: sectionOf(el), near: '', original: label, src: photoSrc(el) }, open };
    }
    if (getComputedStyle(el).position === 'fixed') break; // don't reach through a menu or popup
  }

  if (leaves) {
    const label = openable.getAttribute('aria-label') || openable.textContent?.trim() || 'Link';
    return { spot: { kind: 'link', page, section: sectionOf(openable), near: '', original: label, src: openable.href } };
  }
  return null;
}
