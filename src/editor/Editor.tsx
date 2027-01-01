import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Check, Copy, Mail, Pencil, Share2, X } from 'lucide-react';
import {
  type Change,
  type Saved,
  HAS_ADDRESS,
  groupByPage,
  load,
  pageName,
  sameSpot,
  save,
  toEmailLink,
  toMessage,
} from './changes';
import { applyChanges, hitAt, type Hit } from './page';
import { leaveEditing } from './link';
import './editor.css';

type Panel = { name: 'welcome' } | { name: 'spot'; hit: Hit } | { name: 'review' } | null;

const primary =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#8c7768] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#726155]';
const secondary =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#c5bcb1] bg-white px-5 text-sm font-semibold text-[#5f5046] transition-colors hover:border-[#8c7768]';
const quiet = 'min-h-11 px-1 text-sm font-medium text-[#6d6259] underline underline-offset-4 hover:text-[#332f2c]';
const field =
  'mt-1.5 w-full rounded-xl border border-[#c5bcb1] bg-white px-4 py-3 text-base leading-relaxed text-[#332f2c] focus:border-[#8c7768] focus:outline-2 focus:outline-[#8c7768]';

export function startEditor() {
  const host = document.createElement('div');
  // Keep the site's own shortcuts (Escape and arrows in the photo viewer) from reacting to her typing.
  for (const type of ['keydown', 'keyup'] as const) host.addEventListener(type, (e) => e.stopPropagation());
  document.body.append(host);
  document.documentElement.classList.add('lb-editing');
  createRoot(host).render(<Editor host={host} />);
}

function Editor({ host }: { host: HTMLElement }) {
  const [saved, setSaved] = useState<Saved>(load);
  const [canStore, setCanStore] = useState(true);
  const [panel, setPanel] = useState<Panel>(() => (saved.changes.length ? null : { name: 'welcome' }));
  const { changes } = saved;

  useEffect(() => {
    setCanStore(save(saved));
  }, [saved]);

  /* Show her changes on the page, and again whenever the page redraws (next question, next review, other page) */
  useEffect(() => {
    applyChanges(changes);
    let frame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => applyChanges(changes));
    });
    observer.observe(document.getElementById('root')!, { childList: true, characterData: true, subtree: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [changes]);

  /* Taps on wording and photos open the edit box. Everything else works as usual. */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // detail is 0 for the keyboard and for "Open it", which should do what the button does
      if (e.detail === 0 || !(e.target instanceof Element) || host.contains(e.target)) return;
      const hit = hitAt(e.target, e.clientX, e.clientY);
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();
      setPanel({ name: 'spot', hit });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [host]);

  const close = () => setPanel(null);
  const without = (spot: Change | Hit['spot']) => changes.filter((c) => !sameSpot(c, spot));

  return (
    <div className="font-sans text-[#332f2c]">
      {/* Always-there bar */}
      <div className="fixed inset-x-0 bottom-0 z-[1000] border-t border-[#8c7768]/50 bg-[#2a2522] text-[#f5efe9]">
        <div className="mx-auto flex h-18 max-w-3xl items-center justify-between gap-3 px-4">
          <button onClick={() => setPanel({ name: 'welcome' })} className="flex min-h-11 items-center gap-2.5 text-left">
            <Pencil className="h-4 w-4 shrink-0 text-[#d2c7ba]" />
            <span>
              <span className="block text-sm font-semibold">Edit mode</span>
              <span className="block text-xs text-[#d2c7ba] underline underline-offset-2">How it works</span>
            </span>
          </button>
          <button onClick={() => setPanel({ name: 'review' })} className={`${primary} shrink-0 px-5`}>
            Review and send{changes.length > 0 && ` (${changes.length})`}
          </button>
        </div>
      </div>

      {panel?.name === 'welcome' && (
        <Sheet title="Hi Marissa!" onClose={close}>
          <p className="text-base leading-relaxed text-[#5f5046]">
            This is your site, ready to mark up. Nothing you do here changes the real one. Robert makes the final edits.
          </p>
          <ul className="my-5 space-y-3 text-base leading-relaxed">
            <li>
              <strong className="font-semibold">Words:</strong> tap them and type what they should say.
            </li>
            <li>
              <strong className="font-semibold">Photos:</strong> tap one to leave a note, like "swap this one."
            </li>
            <li>
              <strong className="font-semibold">Menus and buttons:</strong> tap one, then tap "Open it" to see what's inside.
            </li>
            <li>
              <strong className="font-semibold">When you're done:</strong> tap "Review and send."
            </li>
          </ul>
          {!canStore && (
            <p className="mb-5 rounded-xl bg-[#f3e2cb] p-4 text-sm leading-relaxed">
              This browser won't save your changes if you close it. Send them before you leave, or open the link in Safari or Chrome.
            </p>
          )}
          <button onClick={close} className={`${primary} w-full`}>
            Start editing
          </button>
        </Sheet>
      )}

      {panel?.name === 'spot' && (
        <SpotSheet
          key={JSON.stringify(panel.hit.spot)}
          hit={panel.hit}
          existing={changes.find((c) => sameSpot(c, panel.hit.spot))}
          onClose={close}
          onSave={(change) => {
            const at = changes.findIndex((c) => sameSpot(c, change));
            setSaved({ ...saved, changes: at < 0 ? [...changes, change] : changes.map((c, i) => (i === at ? change : c)) });
            close();
          }}
          onUndo={() => {
            setSaved({ ...saved, changes: without(panel.hit.spot) });
            close();
          }}
        />
      )}

      {panel?.name === 'review' && (
        <ReviewSheet
          saved={saved}
          onOther={(other) => setSaved({ ...saved, other })}
          onUndo={(change) => setSaved({ ...saved, changes: without(change) })}
          onClear={() => setSaved({ changes: [], other: '' })}
          onClose={close}
        />
      )}
    </div>
  );
}

/** Panel that slides over the bottom of the page, and stays above the phone's keyboard. */
function Sheet({ title, onClose, guarded, children }: { title: string; onClose: () => void; guarded?: boolean; children: ReactNode }) {
  const [room, setRoom] = useState({ bottom: 0, height: window.innerHeight });
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panel.current?.focus();
    const view = window.visualViewport;
    if (!view) return;
    const measure = () =>
      setRoom({ bottom: Math.max(0, window.innerHeight - view.height - view.offsetTop), height: view.height });
    measure();
    view.addEventListener('resize', measure);
    view.addEventListener('scroll', measure);
    return () => {
      view.removeEventListener('resize', measure);
      view.removeEventListener('scroll', measure);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[1010]" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      {/* A stray tap outside won't throw away what she typed */}
      <div className="absolute inset-0 bg-[#2a2522]/35" onClick={guarded ? undefined : onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        style={{ bottom: room.bottom, maxHeight: room.height * 0.88 }}
        className="absolute inset-x-0 mx-auto max-w-xl overflow-y-auto overscroll-contain rounded-t-3xl bg-[#f5efe9] px-5 pb-7 pt-5 shadow-2xl outline-none sm:px-7"
      >
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-[#6d6259]">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const TITLES = { text: 'Change the wording', photo: 'Note about this photo', link: 'Note about this link' };

function SpotSheet({
  hit,
  existing,
  onSave,
  onUndo,
  onClose,
}: {
  hit: Hit;
  existing?: Change;
  onSave: (change: Change) => void;
  onUndo: () => void;
  onClose: () => void;
}) {
  const { spot, open, capitals } = hit;
  const isText = spot.kind === 'text';
  const [value, setValue] = useState(existing?.value ?? spot.original);
  const [note, setNote] = useState(existing?.note ?? '');
  const typed = value !== (existing?.value ?? spot.original) || note !== (existing?.note ?? '');
  const isChange = (isText && value.trim() !== spot.original) || note.trim() !== '';

  return (
    <Sheet title={TITLES[spot.kind]} onClose={onClose} guarded={typed}>
      {isText ? (
        <>
          <label className="block text-sm font-medium text-[#6d6259]">
            It should say
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              rows={Math.min(8, Math.max(2, Math.ceil(spot.original.length / 38)))}
              className={field}
            />
          </label>
          <p className="mt-2 text-sm leading-relaxed text-[#6d6259]">
            {capitals ? 'This line always shows in capitals on the site. ' : ''}To take it out, clear the box and save.
          </p>
        </>
      ) : (
        <div className="flex items-center gap-4">
          {spot.kind === 'photo' && <img src={spot.src} alt="" className="h-20 w-20 shrink-0 rounded-xl bg-[#e5dfd6] object-cover" />}
          <p className="text-base">{spot.original}</p>
        </div>
      )}

      <label className="mt-4 block text-sm font-medium text-[#6d6259]">
        {isText ? 'Note for Robert (optional)' : 'What should change?'}
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={isText ? 1 : 3}
          placeholder={isText ? 'Make this bigger' : spot.kind === 'photo' ? 'Swap this one' : 'This goes to the wrong page'}
          className={`${field} placeholder:text-[#a3968e]`}
        />
      </label>
      {spot.kind === 'photo' && (
        <p className="mt-2 text-sm leading-relaxed text-[#6d6259]">Have a new photo for this spot? Text or email it to Robert separately.</p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          onClick={() => onSave({ ...spot, value: isText ? value.trim() : '', note: note.trim() })}
          disabled={!isChange}
          className={`${primary} flex-1 disabled:cursor-not-allowed disabled:bg-[#c5bcb1]`}
        >
          Save change
        </button>
        {open && (
          <button
            onClick={() => {
              onClose();
              open();
            }}
            className={secondary}
          >
            Open it
          </button>
        )}
        {existing && (
          <button onClick={onUndo} className={quiet}>
            Undo my change
          </button>
        )}
      </div>
    </Sheet>
  );
}

function ReviewSheet({
  saved,
  onOther,
  onUndo,
  onClear,
  onClose,
}: {
  saved: Saved;
  onOther: (other: string) => void;
  onUndo: (change: Change) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const [sent, setSent] = useState<'email' | 'share' | 'copy' | null>(null);
  const [copied, setCopied] = useState(false);
  const [clearing, setClearing] = useState(false);
  const { changes, other } = saved;
  const empty = changes.length === 0 && !other.trim();
  const message = toMessage(saved);

  const copy = () =>
    navigator.clipboard?.writeText(message).then(
      () => setCopied(true),
      () => setCopied(false),
    );

  const email = () => {
    copy(); // in case no email app opens
    setSent('email');
    window.location.href = toEmailLink(message);
  };

  const share = () => {
    navigator.share({ text: message }).then(
      () => setSent('share'),
      () => undefined, // she closed the share menu
    );
  };

  return (
    <Sheet title="Review and send" onClose={onClose}>
      {changes.length === 0 && (
        <p className="text-base leading-relaxed text-[#5f5046]">No changes yet. Close this and tap any words or photo to start.</p>
      )}

      {groupByPage(changes).map(([page, list]) => (
        <section key={page} className="mb-5">
          <h3 className="mb-1 text-sm font-semibold text-[#6d6259]">{pageName(page)}</h3>
          <ul>
            {list.map((c) => (
              <li
                key={`${c.kind}${c.near}${c.original}${c.src}`}
                className="flex items-start justify-between gap-4 border-b border-[#e0d6ca] py-3 text-base leading-relaxed"
              >
                <div className="min-w-0 break-words">
                  {/* A short line like "Closed" needs its neighbor to make sense */}
                  {c.kind === 'text' && c.original.length < 24 && c.near && <p className="text-sm text-[#6d6259]">{c.near}</p>}
                  {c.kind !== 'text' && <p>{c.original}</p>}
                  {c.kind === 'text' && c.value === c.original && <p>{c.original}</p>}
                  {c.kind === 'text' && c.value !== c.original && (
                    <>
                      <p className="text-sm text-[#857668] line-through">{c.original}</p>
                      <p>{c.value || 'Take this out'}</p>
                    </>
                  )}
                  {c.note && <p className="text-sm text-[#6d6259]">Note: {c.note}</p>}
                </div>
                <button onClick={() => onUndo(c)} className={`${quiet} -my-2 shrink-0`}>
                  Undo
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <label className="block text-sm font-medium text-[#6d6259]">
        Anything else for Robert?
        <textarea value={other} onChange={(e) => onOther(e.target.value)} rows={2} className={field} />
      </label>

      <div className="mt-5 grid gap-3">
        <button onClick={email} disabled={empty} className={`${primary} disabled:cursor-not-allowed disabled:bg-[#c5bcb1]`}>
          <Mail className="h-4 w-4" />
          Email to Robert
        </button>
        <div className="flex flex-wrap gap-3">
          {'share' in navigator && (
            <button onClick={share} disabled={empty} className={`${secondary} flex-1 disabled:opacity-50`}>
              <Share2 className="h-4 w-4" />
              Text it instead
            </button>
          )}
          <button
            onClick={() => {
              setSent('copy');
              copy();
            }}
            disabled={empty}
            className={`${secondary} flex-1 disabled:opacity-50`}
          >
            {sent === 'copy' && copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {sent === 'copy' && copied ? 'Copied' : 'Copy the list'}
          </button>
        </div>
      </div>

      <div role="status">
        {sent === 'email' && (
          <p className="mt-4 rounded-xl bg-white p-4 text-sm leading-relaxed">
            Your email should be open with the list in it.{' '}
            {HAS_ADDRESS ? 'Press send there to finish.' : "Add Robert's address and press send to finish."}
            {copied && ' If nothing opened, the list is copied, so you can paste it into a text to Robert.'}
          </p>
        )}
        {sent === 'copy' && !copied && (
          <p className="mt-4 rounded-xl bg-white p-4 text-sm leading-relaxed">
            Couldn't copy the list on this browser. Use "Email to Robert" instead.
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap justify-between gap-x-6">
        {!empty && (
          <button
            onClick={() => {
              if (clearing) onClear();
              setClearing(!clearing);
            }}
            className={quiet}
          >
            {clearing ? 'Yes, clear everything' : 'Clear all and start over'}
          </button>
        )}
        <button onClick={leaveEditing} className={quiet}>
          Leave editing
        </button>
      </div>
    </Sheet>
  );
}
