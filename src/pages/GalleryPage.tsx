import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { Play, X, Calendar, ExternalLink, ArrowRight, Sparkles } from 'lucide-react';
import { SubpageHeader } from '../components/SubpageHeader';

/* ── Gallery Item Type ── */
export interface GalleryItem {
  id: string;
  type: 'photo' | 'video';
  src: string;
  /** Optional poster thumbnail for videos */
  poster?: string;
  /** Display caption */
  caption: string;
  /** Style tag shown on overlay */
  styleTag: string;
  /** Aspect ratio hint for masonry — 'portrait' | 'landscape' | 'square' */
  aspect: 'portrait' | 'landscape' | 'square';
  /** Deep link into the booking flow (a key of serviceLinks in data.ts) */
  serviceId?: string;
  /** Enlarges the photo in its tile so the hair and head fill it. Opening it shows the whole photo. */
  zoom?: number;
  /** Which part of the photo the tile keeps, e.g. "45% 46%" (0% is the left or top edge, 100% the right or bottom) */
  focus?: string;
  /** For a before photo stacked on an after photo: which part of each to keep, top to bottom */
  halves?: [before: string, after: string];
}

/* ── Gallery items (photos from the shared Drive folder) ── */
const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g2',
    type: 'photo',
    src: '/gallery/look-02.jpg',
    caption: "Heart Design",
    styleTag: 'Designs',
    aspect: 'portrait',
    zoom: 1.65,
    focus: '35% 60%',
    serviceId: 'straight-back',
  },
  {
    id: 'g3',
    type: 'photo',
    src: '/gallery/look-03.jpg',
    caption: "Curly Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['48%', '45%'],
    serviceId: 'curls',
  },
  {
    id: 'g4',
    type: 'photo',
    src: '/gallery/look-04.jpg',
    caption: "Curly Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['25%', '20%'],
    serviceId: 'curls',
  },
  {
    id: 'g5',
    type: 'photo',
    src: '/gallery/look-05.jpg',
    caption: "Half Cornrows heart/swirl",
    styleTag: 'Half Cornrows',
    aspect: 'portrait',
    zoom: 1.05,
    focus: '47% 93%',
    serviceId: 'half-4-6',
  },
  {
    id: 'g7',
    type: 'photo',
    src: '/gallery/look-07.jpg',
    caption: "4 Straight Back Cornrows",
    styleTag: 'Straight Back',
    aspect: 'portrait',
    zoom: 1.65,
    focus: '51% 63%',
    serviceId: 'sb-4',
  },
  {
    id: 'g8',
    type: 'photo',
    src: '/gallery/look-08.jpg',
    caption: "Dutch Braids",
    styleTag: 'Dutch Braids',
    aspect: 'portrait',
    zoom: 2.0,
    focus: '33% 57%',
    serviceId: 'wash-dutch',
  },
  {
    id: 'g10',
    type: 'photo',
    src: '/gallery/look-10.jpg',
    caption: "Cross Over Design",
    styleTag: 'Designs',
    aspect: 'portrait',
    zoom: 1.76,
    focus: '50% 53%',
    serviceId: 'straight-back',
  },
  {
    id: 'g12',
    type: 'photo',
    src: '/gallery/look-12.jpg',
    caption: "Curly Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['10%', '10%'],
    serviceId: 'curls',
  },
  {
    id: 'g13',
    type: 'photo',
    src: '/gallery/look-13.jpg',
    caption: "Swirl Design",
    styleTag: 'Designs',
    aspect: 'portrait',
    zoom: 1.8,
    focus: '56% 62%',
    serviceId: 'straight-back',
  },
  {
    id: 'g14',
    type: 'photo',
    src: '/gallery/look-14.jpg',
    caption: "Curl Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['15%', '15%'],
    serviceId: 'curls',
  },
  {
    id: 'g15',
    type: 'photo',
    src: '/gallery/look-15.jpg',
    caption: "Zig Zag Design",
    styleTag: 'Designs',
    aspect: 'portrait',
    zoom: 2.0,
    focus: '46% 54%',
    serviceId: 'straight-back',
  },
  {
    id: 'g16',
    type: 'photo',
    src: '/gallery/look-16.jpg',
    caption: "Curly Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['10%', '15%'],
    serviceId: 'curls',
  },
  {
    id: 'g18',
    type: 'photo',
    src: '/gallery/look-18.jpg',
    caption: "Curly Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['35%', '35%'],
    serviceId: 'curls',
  },
  {
    id: 'g19',
    type: 'photo',
    src: '/gallery/look-19.jpg',
    caption: "6 Straight Back Cornrows",
    styleTag: 'Straight Back',
    aspect: 'portrait',
    zoom: 2.0,
    focus: '49% 66%',
    serviceId: 'sb-6',
  },
  {
    id: 'g21',
    type: 'photo',
    src: '/gallery/look-21.jpg',
    caption: "4 straight back cornrows",
    styleTag: 'Straight Back',
    aspect: 'portrait',
    zoom: 2.0,
    focus: '50% 60%',
    serviceId: 'straight-back',
  },
  {
    id: 'g22',
    type: 'photo',
    src: '/gallery/look-22.jpg',
    caption: "Dutch braids",
    styleTag: 'Dutch Braids',
    aspect: 'square',
    zoom: 1.67,
    focus: '51% 43%',
    serviceId: 'wash-dutch',
  },
  {
    id: 'g23',
    type: 'photo',
    src: '/gallery/look-23.jpg',
    caption: "Curly Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['35%', '15%'],
    serviceId: 'curls',
  },
  {
    id: 'g25',
    type: 'photo',
    src: '/gallery/look-25.jpg',
    caption: "Curly Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['10%', '10%'],
    serviceId: 'curls',
  },
  {
    id: 'g26',
    type: 'photo',
    src: '/gallery/look-26.jpg',
    caption: "4–6 Half Cornrows",
    styleTag: 'Half Cornrows',
    aspect: 'portrait',
    zoom: 1.8,
    focus: '39% 55%',
    serviceId: 'half-4-6',
  },
  {
    id: 'g27',
    type: 'photo',
    src: '/gallery/look-27.jpg',
    caption: "8–10 Half Cornrows",
    styleTag: 'Half Cornrows',
    aspect: 'portrait',
    zoom: 1.33,
    focus: '67% 61%',
    serviceId: 'half-8-10',
  },
  {
    id: 'g28',
    type: 'photo',
    src: '/gallery/look-28.jpg',
    caption: "8 Straight Back Cornrows",
    styleTag: 'Straight Back',
    aspect: 'portrait',
    zoom: 1.76,
    focus: '39% 61%',
    serviceId: 'sb-8',
  },
  {
    id: 'g29',
    type: 'photo',
    src: '/gallery/look-29.jpg',
    caption: "Curly Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['45%', '20%'],
    serviceId: 'wash-n-go',
  },
  {
    id: 'g30',
    type: 'photo',
    src: '/gallery/look-30.jpg',
    caption: "Swirl Design",
    styleTag: 'Designs',
    aspect: 'portrait',
    zoom: 1.57,
    focus: '55% 75%',
    serviceId: 'straight-back',
  },
  {
    id: 'g31',
    type: 'photo',
    src: '/gallery/look-31.jpg',
    caption: "Silk Press",
    styleTag: 'Silk Press',
    aspect: 'portrait',
    zoom: 1.26,
    focus: '100% 95%',
    serviceId: 'silk-press',
  },
  {
    id: 'g32',
    type: 'photo',
    src: '/gallery/look-32.jpg',
    caption: "Curly Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['25%', '5%'],
    serviceId: 'curls',
  },
  {
    id: 'g33',
    type: 'photo',
    src: '/gallery/look-33.jpg',
    caption: "Pop Smoke design",
    styleTag: 'Designs',
    aspect: 'portrait',
    zoom: 2.14,
    focus: '48% 46%',
    serviceId: 'straight-back',
  },
  {
    id: 'g34',
    type: 'photo',
    src: '/gallery/look-34.jpg',
    caption: "Curly Transformation",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['20%', '65%'],
    serviceId: 'curls',
  },
  {
    id: 'g35',
    type: 'photo',
    src: '/gallery/look-35.jpg',
    caption: "Honey-Blonde Curl Definition — Before & After",
    styleTag: 'Curl Transformation',
    aspect: 'portrait',
    halves: ['45%', '65%'],
    serviceId: 'curls',
  },
  {
    id: 'g36',
    type: 'photo',
    src: '/gallery/look-36.jpg',
    caption: "4–6 Half Cornrows",
    styleTag: 'Half Cornrows',
    aspect: 'portrait',
    zoom: 1.8,
    focus: '26% 60%',
    serviceId: 'half-4-6',
  },
  {
    id: 'g37',
    type: 'photo',
    src: '/gallery/look-37.jpg',
    caption: "Swirl Design",
    styleTag: 'Designs',
    aspect: 'square',
    zoom: 1.5,
    focus: '44% 48%',
    serviceId: 'straight-back',
  },
];

/* ── Filter Tags ── */
const FILTER_TAGS = ['All', 'Straight Back', 'Half Cornrows', 'Designs', 'Dutch Braids', 'Silk Press', 'Curl Transformation'];

/* ── Lightbox Modal ── */
function Lightbox({
  item,
  onClose,
}: {
  item: GalleryItem;
  onClose: () => void;
}) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-8"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 sm:top-0 sm:right-0 z-10 w-10 h-10 rounded-full bg-[#2a2522] border border-[#8c7768]/40 flex items-center justify-center text-white/80 hover:text-white hover:bg-[#332f2c] transition-all shadow-lg"
          aria-label="Close lightbox"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        {/* Media */}
        <div className="w-full rounded-2xl overflow-hidden shadow-2xl bg-[#2a2522]">
          {item.type === 'video' ? (
            <video
              src={item.src}
              poster={item.poster}
              controls
              autoPlay
              playsInline
              className="w-full max-h-[70vh] object-contain"
            />
          ) : (
            <img
              src={item.src}
              alt={item.caption}
              className="w-full max-h-[70vh] object-contain"
            />
          )}
        </div>

        {/* Bottom bar */}
        <div className="w-full mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-1">
          <div>
            <p className="text-white text-sm sm:text-base font-medium">{item.caption}</p>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#c5bcb1] font-semibold mt-1 block">
              {item.styleTag}
            </span>
          </div>
          <Link
            to={item.serviceId ? `/?service=${item.serviceId}&scrollTo=services` : '/?scrollTo=services'}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8c7768] hover:bg-[#726155] text-white text-[11px] font-semibold uppercase tracking-wider rounded-full transition-all duration-300 shadow-md active:scale-95 shrink-0"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book This Look</span>
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Columns with no gaps ── */

/** Tile height for a width of 1 */
const TILE_HEIGHT = { portrait: 4 / 3, landscape: 3 / 4, square: 1 };

/** Puts each photo in the shortest column. Each column's photos then grow to end at the same line. */
function toColumns(items: GalleryItem[], count: number): GalleryItem[][] {
  const columns = Array.from({ length: count }, () => ({ height: 0, items: [] as GalleryItem[] }));
  for (const item of items) {
    const shortest = columns.reduce((a, b) => (b.height < a.height - 0.01 ? b : a));
    shortest.items.push(item);
    shortest.height += TILE_HEIGHT[item.aspect];
  }
  const heights = columns.map((c) => c.height);
  // Use fewer columns when one would have to stretch its photos too far (4 photos look better as 2 and 2).
  return count > 1 && Math.max(...heights) > Math.min(...heights) * 1.51 ? toColumns(items, count - 1) : columns.map((c) => c.items);
}

/** 3 columns from the md breakpoint up, 2 on phones */
function useMaxColumns(): number {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const update = () => setWide(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return wide ? 3 : 2;
}

/* ── Gallery Card ── */
function GalleryCard({
  item,
  index,
  onOpen,
}: {
  item: GalleryItem;
  index: number;
  onOpen: (item: GalleryItem) => void;
}) {
  const aspectClass =
    item.aspect === 'landscape'
      ? 'aspect-[4/3]'
      : item.aspect === 'square'
      ? 'aspect-square'
      : 'aspect-[3/4]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20, transition: { duration: 0.2 } }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative cursor-pointer ${aspectClass}`}
      style={{ flexGrow: TILE_HEIGHT[item.aspect] }}
      onClick={() => onOpen(item)}
    >
      <div className="absolute inset-0 rounded-xl sm:rounded-2xl overflow-hidden bg-[#e5dfd6] border border-[#e5dfd6]/60 shadow-sm hover:shadow-xl transition-all duration-500">
        {/* Image / Video Thumbnail */}
        {item.type === 'video' ? (
          <>
            {item.poster ? (
              <img
                src={item.poster}
                alt={item.caption}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <video
                src={item.src}
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            )}
            {/* Play badge */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-14 h-14 rounded-full bg-[#2a2522]/60 backdrop-blur-sm border border-white/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Play className="w-5 h-5 text-white ml-0.5" fill="white" />
              </div>
            </div>
          </>
        ) : item.halves ? (
          <div className="w-full h-full transition-transform duration-700 group-hover:scale-105">
            {item.halves.map((top, i) => (
              <div key={i} className="relative h-1/2 overflow-hidden">
                <div
                  className="absolute inset-x-0 aspect-[9/8] min-h-full overflow-hidden"
                  style={{ top, transform: `translateY(-${top})` }}
                >
                  <img
                    src={item.src}
                    alt={i === 0 ? item.caption : ''}
                    className="absolute left-0 w-full h-[200%] max-w-none object-cover"
                    style={{ top: i === 0 ? 0 : '-100%' }}
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="w-full h-full" style={{ transform: item.zoom && `scale(${item.zoom})`, transformOrigin: item.focus }}>
            <img
              src={item.src}
              alt={item.caption}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              style={{ objectPosition: item.focus }}
              loading="lazy"
            />
          </div>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#2a2522]/90 via-[#2a2522]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex flex-col justify-end p-4 sm:p-5">
          {/* Style tag pill */}
          <span className="self-start text-[9px] uppercase tracking-[0.2em] font-semibold text-[#f5efe9] bg-[#8c7768]/80 backdrop-blur-sm px-3 py-1 rounded-full mb-2">
            {item.styleTag}
          </span>

          <p className="text-white text-sm sm:text-base font-medium leading-snug mb-3">
            {item.caption}
          </p>

          {/* Book CTA */}
          <Link
            to={item.serviceId ? `/?service=${item.serviceId}&scrollTo=services` : '/?scrollTo=services'}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 self-start px-4 py-2 bg-white/95 hover:bg-white text-[#332f2c] text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider rounded-full transition-all duration-300 shadow-sm active:scale-95"
          >
            <Calendar className="w-3 h-3" />
            <span>Book This Look</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Gallery Page ── */
export function GalleryPage() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  const filtered =
    activeFilter === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.styleTag === activeFilter);

  const maxColumns = useMaxColumns();
  const columns = toColumns(filtered, Math.min(maxColumns, filtered.length || 1));

  /* Scroll to top on mount, and set the tab title (gallery.html sets it on a fresh load) */
  useEffect(() => {
    document.title = 'Gallery: Braids, Curls & Silk Press | Lasting Beauty';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#f5efe9] selection:bg-[#8c7768] selection:text-white">
      <SubpageHeader />

      {/* ── Hero banner ── */}
      <section className="pt-28 sm:pt-32 lg:pt-36 pb-12 sm:pb-16 relative overflow-hidden">
        {/* Decorative blurs */}
        <div className="absolute top-10 left-0 w-80 h-80 bg-[#d2c7ba] rounded-full opacity-15 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#e5dfd6] rounded-full opacity-20 blur-[140px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="w-16 h-[1px] bg-[#8c7768] mx-auto mb-6" />
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#332f2c] tracking-[0.06em]">
              MY <span className="font-script text-5xl sm:text-6xl lg:text-7xl tracking-normal">Portfolio</span>
            </h1>
          </motion.div>
        </div>
      </section>

      {/* ── Filter bar ── */}
      <section className="sticky top-16 lg:top-20 z-30 bg-[#f5efe9]/95 backdrop-blur-md border-y border-[#e5dfd6]/80">
        <div
          ref={filterRef}
          className="max-w-7xl mx-auto px-5 sm:px-8 py-3 sm:py-4 flex items-center gap-2 sm:gap-3 overflow-x-auto scrollbar-hide"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#8c7768] shrink-0 mr-1" />
          {FILTER_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveFilter(tag)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-[10px] sm:text-[11px] uppercase tracking-[0.15em] font-semibold transition-all duration-300 shrink-0 ${
                activeFilter === tag
                  ? 'bg-[#332f2c] text-[#f5efe9] shadow-md'
                  : 'bg-white/70 text-[#6d6259] border border-[#e5dfd6] hover:bg-white hover:border-[#d2c7ba]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {/* ── Masonry Gallery Grid ── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-14 lg:py-16">
        <AnimatePresence mode="popLayout">
          {filtered.length > 0 ? (
            <motion.div
              key={activeFilter}
              className="flex justify-center gap-4 sm:gap-5"
            >
              {columns.map((items, column) => (
                <div key={column} className="flex min-w-0 max-w-md flex-1 flex-col gap-4 sm:gap-5">
                  {items.map((item, row) => (
                    <GalleryCard key={item.id} item={item} index={row * columns.length + column} onOpen={setLightboxItem} />
                  ))}
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <p className="text-[#8c7768] font-serif text-xl mb-2">No looks yet for this style</p>
              <p className="text-[#c5bcb1] text-sm">Check back soon — new photos & videos added regularly</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── CTA banner at bottom ── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="mt-16 sm:mt-20 bg-[#332f2c] rounded-2xl sm:rounded-3xl px-8 sm:px-12 py-10 sm:py-14 text-center relative overflow-hidden"
        >
          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-60 h-60 bg-[#8c7768] rounded-full opacity-10 blur-[80px] pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-[#d2c7ba] rounded-full opacity-8 blur-[100px] pointer-events-none" />

          <div className="relative z-10">
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#f5efe9] tracking-[0.06em] mb-3">
              LOVE WHAT <span className="font-script text-3xl sm:text-4xl lg:text-5xl tracking-normal">You See?</span>
            </h2>
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#c5bcb1] font-medium mb-8 max-w-md mx-auto">
              Book your appointment today and let's create your perfect look
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link
                to="/?scrollTo=services"
                className="inline-flex items-center gap-2 px-7 py-3 bg-[#8c7768] hover:bg-[#a38e7d] text-white text-[11px] font-semibold uppercase tracking-wider rounded-full transition-all duration-300 shadow-lg active:scale-95"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Find Your Style & Book</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <a
                href="https://www.instagram.com/braids_by_lastingbeauty/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3 border border-[#8c7768]/40 text-[#d2c7ba] hover:text-white hover:border-[#8c7768] text-[11px] font-semibold uppercase tracking-wider rounded-full transition-all duration-300"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>See More on Instagram</span>
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Minimal footer ── */}
      <footer className="border-t border-[#e5dfd6] py-6 text-center">
        <Link to="/" className="text-[10px] uppercase tracking-[0.2em] text-[#8c7768] hover:text-[#332f2c] font-semibold transition-colors">
          ← Back to Lasting Beauty
        </Link>
      </footer>

      {/* ── Lightbox ── */}
      <AnimatePresence>
        {lightboxItem && (
          <Lightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
