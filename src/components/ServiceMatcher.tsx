import { openBooking } from '../lib/openBooking';
import { PHONE_DISPLAY, SMS_URL, EMAIL } from '../contact';
import { useState, useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'motion/react';
import { ChevronRight, ArrowLeft, ArrowRight, Copy, Check, MapPin, Sparkles, Scissors } from 'lucide-react';
import {
  DESIGNS_OPEN,
  type Answers,
  type CurlService,
  type Thickness,
  type AddOn,
  mainPaths,
  curlServices,
  braidTypes,
  cornrowStyles,
  designs,
  deepWash,
  deepConditioning,
  silkPressInfo,
  resolve,
  formatMinutes,
} from '../data';

/** A partial set of answers to jump into the flow with (from reviews, gallery and shared links). */
export type ServiceTargetSelection = Answers;

interface ServiceMatcherProps {
  targetSelection?: ServiceTargetSelection | null;
  onClearTargetSelection?: () => void;
}

type StepId =
  | 'path'
  | 'visit'
  | 'curlService'
  | 'thickness'
  | 'braidType'
  | 'cornrowStyle'
  | 'count'
  | 'design'
  | 'deepWash'
  | 'mask'
  | 'beachy'
  | 'card';

function stepsFor(a: Answers): StepId[] {
  const steps: StepId[] = ['path'];
  if (a.path === 'curls') {
    steps.push('visit', 'curlService', 'thickness');
  } else if (a.path === 'braids') {
    steps.push('braidType', 'thickness');
    if (a.braidType === 'cornrows') steps.push('cornrowStyle', 'count');
    if (DESIGNS_OPEN && a.braidType === 'cornrows') steps.push('design');
    steps.push('deepWash', 'mask');
  } else if (a.path === 'silk') {
    steps.push('thickness', 'beachy');
  }
  steps.push('card');
  return steps;
}

function isAnswered(step: StepId, a: Answers): boolean {
  switch (step) {
    case 'path': return !!a.path;
    case 'visit': return !!a.visit || !!a.curlService;
    case 'curlService': return !!a.curlService;
    case 'thickness': return !!a.thickness;
    case 'braidType': return !!a.braidType;
    case 'cornrowStyle': return !!a.cornrowStyle;
    case 'count': return !!a.count;
    case 'design': return a.design !== undefined;
    case 'deepWash': return a.deepWash !== undefined;
    case 'mask': return a.mask !== undefined;
    case 'beachy': return a.beachy !== undefined;
    case 'card': return false;
  }
}

/** A short, warm reaction to the answer just given. */
function reactionFor(prev: Answers, next: Answers): string | undefined {
  if (!prev.visit && next.visit === 'new') return 'Welcome!';
  if (!prev.visit && next.visit === 'returning') return 'So good to see you again!';
  if (prev.curlService === undefined && next.curlService) return 'Good choice.';
  return undefined;
}

const money = (n: number, plus?: boolean) => `$${n}${plus ? '+' : ''}`;

/* ── Small building blocks ── */

function Question({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <h3 className="text-xl sm:text-2xl font-serif text-[#332f2c] leading-snug">{title}</h3>
      {sub && <p className="mt-1.5 text-sm text-[#8c7768] leading-relaxed">{sub}</p>}
    </div>
  );
}

function Choice({
  onClick,
  title,
  sub,
  meta,
  image,
  icon,
  comingSoon,
}: {
  onClick: () => void;
  title: string;
  sub?: string;
  meta?: string;
  image?: string;
  icon?: ReactNode;
  /** Faded, can't be picked, and says "Coming soon" instead of a price. */
  comingSoon?: boolean;
}) {
  const faded = comingSoon ? 'opacity-50' : '';
  return (
    <button
      onClick={comingSoon ? undefined : onClick}
      aria-disabled={comingSoon || undefined}
      className={`w-full border border-[#e5dfd6] text-left rounded-2xl flex items-center gap-4 ${
        image ? 'overflow-hidden pr-3 sm:pr-4' : 'p-3 sm:p-4'
      } ${
        comingSoon
          ? 'bg-white/40 cursor-default'
          : 'bg-white hover:bg-[#fcfbf9] hover:border-[#8c7768] hover:shadow-[0_4px_20px_rgba(140,119,104,0.12)] transition-all duration-300 group active:scale-[0.99]'
      }`}
    >
      {image ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          className={`w-28 sm:w-40 aspect-square self-stretch object-cover shrink-0 bg-[#f5efe9] ${faded}`}
        />
      ) : icon ? (
        <div className={`w-12 h-12 rounded-xl bg-[#f5efe9] flex items-center justify-center shrink-0 text-[#8c7768] ${faded}`}>{icon}</div>
      ) : null}
      <div className={`flex-1 min-w-0 ${image ? 'py-3' : ''}`}>
        <span className={`font-serif text-lg text-[#332f2c] block group-hover:text-[#8c7768] transition-colors leading-tight ${faded}`}>
          {title}
        </span>
        {sub && <span className={`block text-xs text-[#6d6259] mt-1 leading-snug ${faded}`}>{sub}</span>}
        {comingSoon && (
          <span className="mt-2 inline-block rounded-full bg-[#e9ddd0] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#5f5046]">
            Coming soon
          </span>
        )}
        {meta && !comingSoon && (
          <span className="block text-xs text-[#6d6259] uppercase tracking-wider font-semibold mt-1.5">{meta}</span>
        )}
      </div>
      {!comingSoon && (
        <ChevronRight
          className={`w-5 h-5 text-[#c5bcb1] group-hover:text-[#8c7768] transition-colors shrink-0 ${image ? 'hidden sm:block' : ''}`}
        />
      )}
    </button>
  );
}

/** Yes or no to one add-on, with what it is, its price and its time. */
function AddOnQuestion({
  title,
  addOn,
  onAnswer,
}: {
  title: string;
  addOn: AddOn & { description: string };
  onAnswer: (yes: boolean) => void;
}) {
  return (
    <>
      <Question title={title} sub={addOn.description} />
      <div className="bg-white border border-[#e5dfd6] rounded-2xl p-4 mb-4 flex items-center justify-between">
        <span className="font-serif text-lg text-[#332f2c] leading-tight">{addOn.name}</span>
        <span className="shrink-0 pl-3 text-xs font-semibold text-[#6d6259]">
          {[`+${money(addOn.price, addOn.pricePlus)}`, formatMinutes(addOn.minutes)].filter(Boolean).join(' · ')}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onAnswer(true)}
          className="bg-[#8c7768] hover:bg-[#726155] text-white rounded-full py-4 text-xs uppercase tracking-[0.18em] font-semibold transition-all active:scale-95"
        >
          Yes, add it
        </button>
        <button
          onClick={() => onAnswer(false)}
          className="bg-white border border-[#e5dfd6] hover:border-[#8c7768] text-[#8c7768] rounded-full py-4 text-xs uppercase tracking-[0.18em] font-semibold transition-all active:scale-95"
        >
          No thanks
        </button>
      </div>
    </>
  );
}

/** Strands icon for the thickness question: more strands, thicker hair. */
function Strands({ n }: { n: number }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => {
        const x = 14 + (i - (n - 1) / 2) * 6;
        return (
          <path
            key={i}
            d={`M${x} 3 C ${x - 4} 8, ${x + 4} 12, ${x} 16 S ${x - 4} 22, ${x} 25`}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

/** "Thin - Medium" on a tile, "thin to medium hair" in a sentence. */
const hairWords = (label: string) => `${label.replace(' - ', ' to ')} hair`;

const THICKNESS: { id: Thickness; label: string; sub: string; icon: ReactNode }[] = [
  {
    id: 'thinMed',
    label: 'Thin - Medium',
    sub: 'Your hair has a lighter feel with less overall fullness, or lands in the middle between thin - thick.',
    icon: <Strands n={2} />,
  },
  {
    id: 'thick',
    label: 'Thick',
    sub: 'Your hair feels full, dense and abundant, with a larger amount of hair to work with.',
    icon: <Strands n={3} />,
  },
  {
    id: 'sides',
    label: 'Sides shaved, long on top',
    sub: "The sides are shaved and you have longer hair on top. Thickness doesn't matter for this one.",
    icon: <Scissors className="w-5 h-5" />,
  },
];

/* ── Main component ── */

export function ServiceMatcher({ targetSelection, onClearTargetSelection }: ServiceMatcherProps) {
  // Each answer pushes a new state, so Back simply pops one.
  const [history, setHistory] = useState<Answers[]>([{}]);
  const [reaction, setReaction] = useState<string | undefined>();
  const [copied, setCopied] = useState(false);
  const [showIncluded, setShowIncluded] = useState(false);

  const answers = history[history.length - 1];
  const steps = stepsFor(answers);
  const step = steps.find((s) => !isAnswered(s, answers)) ?? 'card';
  const stepIndex = steps.indexOf(step);
  const resolved = step === 'card' ? resolve(answers) : null;

  // Jump in from a review, gallery photo or shared link.
  useEffect(() => {
    if (!targetSelection) return;
    setHistory(Object.keys(targetSelection).length ? [{}, targetSelection] : [{}]);
    setReaction(undefined);
  }, [targetSelection]);

  const answer = (patch: Answers) => {
    const next = { ...answers, ...patch };
    setReaction(reactionFor(answers, next));
    setHistory((h) => [...h, next]);
    setShowIncluded(false);
  };

  const back = () => {
    if (history.length <= 1) return;
    setHistory((h) => h.slice(0, -1));
    setReaction(undefined);
    onClearTargetSelection?.();
  };

  const restart = () => {
    setHistory([{}]);
    setReaction(undefined);
    onClearTargetSelection?.();
  };

  const bookingUrl = resolved?.service.bookingUrl;

  const handleCopy = async () => {
    if (!bookingUrl) return;
    try {
      await navigator.clipboard.writeText(bookingUrl);
    } catch {
      const t = document.createElement('textarea');
      t.value = bookingUrl;
      t.style.position = 'fixed';
      t.style.left = '-9999px';
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      document.body.removeChild(t);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  /* ── Step content ── */

  const renderStep = (): ReactNode => {
    switch (step) {
      case 'path':
        return (
          <>
            <Question title="Hi, I'm Marissa! What service are you looking to get done?" />
            <div className="flex flex-col gap-3">
              {mainPaths.map((p) => (
                <Choice
                  key={p.id}
                  onClick={() => answer({ path: p.id })}
                  title={p.label}
                  sub={p.tagline}
                  image={p.image}
                />
              ))}
            </div>
          </>
        );

      case 'visit':
        return (
          <>
            <Question title="Have you sat in my chair before?" />
            <div className="flex flex-col gap-3">
              <Choice
                onClick={() => answer({ visit: 'new' })}
                title="I'm a new client"
                sub="First visits start with the new client curly transformation, or a wash n go."
                icon={<Sparkles className="w-5 h-5" />}
              />
              <Choice
                onClick={() => answer({ visit: 'returning' })}
                title="I'm a returning client"
                sub="Curly services for returning clients."
                icon={<ArrowRight className="w-5 h-5" />}
              />
            </div>
          </>
        );

      case 'curlService': {
        // What has its own calendar link. The rest says "Coming soon", so nobody ends up in the GlossGenius list of services.
        const bookable = (id: CurlService) =>
          THICKNESS.flatMap((t) => {
            const r = resolve({ path: 'curls', curlService: id, thickness: t.id });
            return r ? [{ label: t.label, price: r.service.price }] : [];
          });
        const options = curlServices.filter((s) => !answers.visit || s.visits.includes(answers.visit));
        const priceLine = (id: CurlService) => {
          const found = bookable(id);
          if (!found.length) return undefined;
          return found.length === 1 ? `${money(found[0].price)} · ${hairWords(found[0].label)}` : `From ${money(Math.min(...found.map((f) => f.price)))}`;
        };
        return (
          <>
            <Question
              title={answers.visit === 'new' ? "For your first visit, I'll start you with one of these services." : 'What are we doing this time?'}
            />
            <div className="flex flex-col gap-3">
              {options.map((s) => (
                <Choice
                  key={s.id}
                  onClick={() => answer({ curlService: s.id })}
                  title={s.name}
                  sub={s.tagline}
                  meta={`${priceLine(s.id)}${s.id === 'dry-cut' ? ' · Returning clients only' : ''}`}
                  comingSoon={!priceLine(s.id)}
                />
              ))}
            </div>
          </>
        );
      }

      case 'thickness': {
        // Marissa only wants the shaved sides choice on curly services.
        const options = THICKNESS.filter((t) => t.id !== 'sides' || answers.path === 'curls').map((t) => {
          const service = resolve({ ...answers, thickness: t.id, beachy: false })?.service;
          const price = service && [money(service.price, service.pricePlus), formatMinutes(service.minutes)].filter(Boolean).join(' · ');
          return { ...t, price };
        });
        // Braids only show a price here once thick hair has its own. Until then it would be the same on both.
        const showPrices = answers.path !== 'braids' || options.some((o) => o.price !== options[0].price);
        return (
          <>
            <Question title="Tell me about your hair?" />
            <div className="flex flex-col gap-3">
              {options.map((o) => (
                <Choice
                  key={o.id}
                  onClick={() => answer({ thickness: o.id })}
                  title={o.label}
                  sub={o.sub}
                  meta={showPrices ? o.price : undefined}
                  icon={o.icon}
                  comingSoon={answers.braidType !== 'cornrows' && !o.price}
                />
              ))}
            </div>
          </>
        );
      }

      case 'braidType':
        return (
          <>
            <Question title="Are you looking for cornrows or Dutch braids?" sub="I braid your natural hair only, no added hair. All hair types are welcome." />
            <div className="flex flex-col gap-3">
              {braidTypes.map((b) => (
                <Choice key={b.id} onClick={() => answer({ braidType: b.id })} title={b.name} sub={b.tagline} image={b.image} />
              ))}
            </div>
          </>
        );

      case 'cornrowStyle':
        return (
          <>
            <Question title="Full head, or half?" />
            <div className="flex flex-col gap-3">
              {cornrowStyles.map((s) => (
                <Choice
                  key={s.id}
                  onClick={() => answer({ cornrowStyle: s.id })}
                  title={s.name}
                  sub={s.tagline}
                  image={s.image}
                  icon={<Sparkles className="w-5 h-5" />}
                />
              ))}
            </div>
          </>
        );

      case 'count': {
        const style = cornrowStyles.find((s) => s.id === answers.cornrowStyle)!;
        return (
          <>
            <Question title={style.countQuestion} />
            <div className="flex flex-col gap-3">
              {style.counts.map((c) => {
                const r = resolve({ ...answers, count: c.id, design: 'none' });
                return (
                  <Choice
                    key={c.id}
                    onClick={() => answer({ count: c.id })}
                    title={c.label}
                    sub={c.hint}
                    meta={r ? [money(r.service.price, r.service.pricePlus), formatMinutes(r.service.minutes)].filter(Boolean).join(' · ') : undefined}
                  />
                );
              })}
            </div>
          </>
        );
      }

      case 'design':
        return (
          <>
            <Question title="Want to add a design?" sub="Tap one to add, or keep it straight parting." />
            <div className="grid grid-cols-2 gap-3">
              {designs.map((d) => (
                <button
                  key={d.id}
                  onClick={() => answer({ design: d.id })}
                  className="bg-white border border-[#e5dfd6] hover:border-[#8c7768] rounded-2xl overflow-hidden text-left transition-all active:scale-[0.98] group"
                >
                  <span className="block aspect-[4/3] overflow-hidden bg-[#f5efe9]">
                    <img
                      src={d.image}
                      alt={`${d.name} design`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </span>
                  <span className="block px-3 pt-2 font-serif text-base text-[#332f2c] group-hover:text-[#8c7768]">{d.name}</span>
                  <span className="block px-3 pb-3 text-xs uppercase tracking-wider font-semibold text-[#6d6259]">
                    +{money(d.price, d.pricePlus)}
                  </span>
                </button>
              ))}
              {/* Sits next to the fifth photo, so the grid has no gap. */}
              <button
                onClick={() => answer({ design: 'none' })}
                className="border border-[#e5dfd6] hover:border-[#8c7768] bg-white rounded-2xl px-3 sm:px-4 py-4 text-[11px] sm:text-xs leading-relaxed uppercase tracking-[0.12em] sm:tracking-[0.18em] font-semibold text-[#8c7768] transition-all active:scale-[0.98]"
              >
                No design, keep the parting straight
              </button>
            </div>
          </>
        );

      // Comes before the mask, at Marissa's request.
      case 'deepWash':
        return <AddOnQuestion title="Does your hair need a deep wash first?" addOn={deepWash} onAnswer={(yes) => answer({ deepWash: yes })} />;

      case 'mask':
        return <AddOnQuestion title="Want to treat your hair a little extra?" addOn={deepConditioning} onAnswer={(yes) => answer({ mask: yes })} />;

      case 'beachy':
        return (
          <>
            <Question title="Want me to finish with loose, beachy curls?" sub="For a soft, effortless look after your press." />
            <div className="flex flex-col gap-3">
              <Choice onClick={() => answer({ beachy: true })} title="Yes, beachy curls" sub="Soft, loose waves" image={silkPressInfo.image} />
              <Choice onClick={() => answer({ beachy: false })} title="No, keep it sleek" sub="Straight and smooth" icon={<Sparkles className="w-5 h-5" />} />
            </div>
          </>
        );

      case 'card':
        return renderCard();
    }
  };

  const renderCard = (): ReactNode => {
    if (!resolved) {
      return (
        <div className="text-center py-10">
          <p className="text-sm text-[#6d6259] mb-4">Hmm, that combination isn't on my menu right now.</p>
          <button onClick={restart} className="text-xs uppercase tracking-[0.18em] font-semibold text-[#8c7768] underline">
            Start over
          </button>
        </div>
      );
    }
    const { service, addOns, detail, description, arrival } = resolved;
    const total = service.price + addOns.reduce((s, a) => s + a.price, 0);
    const plus = !!service.pricePlus || addOns.some((a) => a.pricePlus);
    const allTimed = !!service.minutes && addOns.every((a) => a.minutes);
    const totalTime = allTimed ? formatMinutes(service.minutes! + addOns.reduce((s, a) => s + (a.minutes ?? 0), 0)) : undefined;

    return (
      <div className="bg-gradient-to-br from-[#fcfbf9] to-[#f5efe9] p-5 sm:p-7 w-full rounded-[2rem] border border-[#e5dfd6] shadow-xl relative overflow-hidden">
        <h3 className="text-2xl sm:text-3xl font-serif text-[#332f2c] leading-tight">{service.name}</h3>
        {detail.length > 0 && (
          <p className="text-[10px] text-[#8c7768] uppercase tracking-widest font-semibold mt-2">{detail.join(' · ')}</p>
        )}

        {/* Price and time */}
        <div className={`grid ${totalTime ? 'grid-cols-2' : 'grid-cols-1'} gap-3 my-5`}>
          <div className="bg-white/80 p-4 rounded-2xl border border-[#e5dfd6]/80 text-center">
            <span className="block text-[9px] text-[#8c7768] uppercase tracking-widest font-semibold">Total</span>
            <span className="font-serif text-2xl text-[#332f2c]">{money(total, plus)}</span>
          </div>
          {totalTime && (
            <div className="bg-white/80 p-4 rounded-2xl border border-[#e5dfd6]/80 text-center">
              <span className="block text-[9px] text-[#8c7768] uppercase tracking-widest font-semibold">About</span>
              <span className="font-serif text-2xl text-[#332f2c]">{totalTime}</span>
            </div>
          )}
        </div>

        {addOns.length > 0 && (
          <div className="text-xs text-[#6d6259] mb-5 space-y-1">
            <div className="flex justify-between">
              <span>{service.name}</span>
              <span>{money(service.price, service.pricePlus)}</span>
            </div>
            {addOns.map((a) => (
              <div key={a.name} className="flex justify-between">
                <span>+ {a.name}</span>
                <span>{money(a.price, a.pricePlus)}</span>
              </div>
            ))}
          </div>
        )}

        {/* What's included */}
        <button
          onClick={() => setShowIncluded((v) => !v)}
          aria-expanded={showIncluded}
          className="w-full flex items-center gap-3 text-left p-3.5 rounded-2xl bg-[#e9ddd0] hover:bg-[#e3d4c4] border border-[#8c7768] transition-colors"
        >
          <span className="w-9 h-9 rounded-full bg-[#8c7768] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="flex-1 font-serif text-lg font-semibold text-[#332f2c] leading-tight">What's included</span>
          <span className="hidden sm:inline text-[10px] uppercase tracking-wider font-semibold text-[#5f5046]">{showIncluded ? 'Hide' : 'See details'}</span>
          <ChevronRight className={`w-4 h-4 text-[#5f5046] transition-transform ${showIncluded ? '-rotate-90' : 'rotate-90'}`} />
        </button>
        <AnimatePresence initial={false}>
          {showIncluded && (
            <motion.p
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="text-sm leading-relaxed text-[#6d6259] overflow-hidden px-1"
            >
              <span className="block pt-3">{description}</span>
            </motion.p>
          )}
        </AnimatePresence>

        {/* Before you come in */}
        <div className="bg-white/90 rounded-2xl p-4 border border-[#e5dfd6] text-left my-4 space-y-2.5 text-xs text-[#6d6259]">
          <p className="font-serif text-sm font-semibold text-[#332f2c]">Before you come in</p>
          {arrival && (
            <p className="flex gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8c7768] mt-1.5 shrink-0" />
              <span>{arrival}</span>
            </p>
          )}
          <p className="flex gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8c7768] mt-1.5 shrink-0" />
            <span>
              <strong className="text-[#332f2c] font-semibold">{money(service.deposit)} deposit</strong> at checkout. It goes towards your total and is
              non-refundable unless I need to cancel.
            </span>
          </p>
          <p className="flex gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8c7768] mt-1.5 shrink-0" />
            <span>
              Please complete the <strong className="text-[#332f2c] font-semibold">form + waiver</strong> after booking. Your appointment stays pending
              until I review and accept it.
            </span>
          </p>
          <p className="flex gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#8c7768] mt-0.5 shrink-0" />
            <span>12930 SE 162nd Ave., Suite 109, Happy Valley, OR 97086</span>
          </p>
        </div>

        <button
          onClick={() => {
            if (bookingUrl) openBooking(bookingUrl);
          }}
          className="w-full bg-[#8c7768] text-white font-medium tracking-[0.2em] text-xs py-4 sm:py-5 rounded-full hover:bg-[#726155] transition-all shadow-md active:scale-95 uppercase flex items-center justify-center gap-2 group"
        >
          <span>Pick your date</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>

        <div className="mt-4 flex justify-center text-[10px] text-[#8c7768] uppercase tracking-[0.15em] font-semibold">
          <button onClick={handleCopy} className="inline-flex items-center gap-1.5 hover:text-[#332f2c] transition-colors">
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span className={copied ? 'text-emerald-700' : ''}>{copied ? 'Link copied!' : 'Copy booking link'}</span>
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-[#6d6259] leading-relaxed">
          Questions? Please text or email
          <br />
          <a href={SMS_URL} className="inline-block py-1 text-[#332f2c] underline decoration-[#8c7768] hover:text-[#8c7768] transition-colors">
            {PHONE_DISPLAY}
          </a>
          <br />
          <a href={`mailto:${EMAIL}`} className="inline-block py-1 text-[#332f2c] underline decoration-[#8c7768] hover:text-[#8c7768] transition-colors">
            {EMAIL}
          </a>
        </p>

        <p className="mt-6 text-center font-script text-2xl text-[#8c7768]">See you soon! — Marissa</p>
      </div>
    );
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-white/70 backdrop-blur-md rounded-3xl border border-[#e5dfd6] shadow-[0_8px_60px_rgba(140,119,104,0.1)] overflow-hidden">
      <div className="px-5 sm:px-8 py-7">
        {/* Progress */}
        <div className="flex items-center justify-center gap-1.5 mb-5" aria-hidden="true">
          {steps.map((s, i) => (
            <div
              key={s + i}
              className={`h-1.5 rounded-full transition-all duration-500 ${i <= stepIndex ? 'w-8 bg-[#8c7768]' : 'w-3 bg-[#e5dfd6]'}`}
            />
          ))}
        </div>

        <div className="h-8 mb-2 flex items-center justify-between">
          {history.length > 1 ? (
            <button
              onClick={back}
              className="flex items-center text-[#8c7768] hover:text-[#332f2c] text-xs font-semibold tracking-wider uppercase transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </button>
          ) : (
            <span />
          )}
          {history.length > 1 && (
            <button onClick={restart} className="text-[10px] text-[#a3968e] hover:text-[#332f2c] uppercase tracking-wider font-medium transition-colors">
              Start over
            </button>
          )}
        </div>

        <motion.div
          className="min-h-[360px] relative touch-pan-y"
          drag={history.length > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
            if (history.length > 1 && (info.offset.x > 80 || info.velocity.x > 400)) back();
          }}
          key={`drag-${history.length}`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${step}-${history.length}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="w-full"
            >
              {reaction && step !== 'card' && (
                <p className="font-script text-2xl text-[#8c7768] mb-1 leading-none">{reaction}</p>
              )}
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
