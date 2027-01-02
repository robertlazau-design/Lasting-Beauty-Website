import { motion } from 'motion/react';
import { HERO_PHOTO } from '../photos';

export function Hero() {
  // Over the photo the words go light and sit low, clear of her face.
  const ink = HERO_PHOTO ? 'text-[#f5efe9]' : 'text-[#332f2c]';

  const scrollToServices = () => {
    const el = document.getElementById('services');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className={`relative min-h-screen flex justify-center overflow-hidden ${HERO_PHOTO ? 'lg:min-h-[max(100vh,50vw)] items-end bg-[#e4e2e3]' : 'items-center'}`}
    >
      {HERO_PHOTO ? <PhotoBackground /> : <PlainBackground />}

      {/* Hero content */}
      <div className={`relative z-10 text-center px-6 mx-auto flex flex-col items-center ${HERO_PHOTO ? 'w-full pb-12 sm:pb-14' : 'max-w-3xl'}`}>
        {HERO_PHOTO && <LetteringFade />}

        {/* Decorative line */}
        {!HERO_PHOTO && (
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="w-20 h-[1px] bg-[#8c7768] mb-8"
          />
        )}

        {/* Main heading */}
        <h1 className="flex flex-col items-center">
          <span className={HERO_PHOTO ? 'flex flex-col lg:flex-row items-center lg:items-baseline lg:gap-6' : 'contents'}>
            <motion.span
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className={`block font-serif text-6xl sm:text-7xl tracking-[0.1em] leading-none ${ink} ${HERO_PHOTO ? 'lg:text-[min(8rem,13vh)]' : 'md:text-8xl lg:text-9xl mb-1'}`}
            >
              LASTING
            </motion.span>{' '}
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className={`block font-script text-6xl sm:text-7xl rotate-[-2deg] tracking-wide ${HERO_PHOTO ? 'lg:text-[min(8rem,13vh)] leading-none -mt-1 lg:mt-0 text-[#e5d3c1]' : 'md:text-8xl lg:text-9xl -mt-2 sm:-mt-4 text-[#8c7768]'}`}
            >
              Beauty
            </motion.span>
          </span>{' '}
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.65 }}
            className={`block mt-3 font-serif italic text-xl sm:text-2xl tracking-wide ${ink} ${HERO_PHOTO ? '' : 'md:text-3xl'}`}
          >
            by Marissa Martin
          </motion.span>
        </h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className={`text-[11px] sm:text-xs uppercase tracking-[0.25em] font-medium max-w-lg leading-relaxed text-balance ${HERO_PHOTO ? 'mt-4 text-[#f5efe9]' : 'mt-6 text-[#6d6259]'}`}
        >
          Curls, braids, and silk press for ages 5+
        </motion.p>

        {/* CTA Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          onClick={scrollToServices}
          className={`px-10 py-4 border-2 text-xs uppercase tracking-[0.25em] font-semibold rounded-full transition-all duration-400 active:scale-95 hover:shadow-[0_4px_20px_rgba(51,47,44,0.2)] ${
            HERO_PHOTO
              ? 'mt-6 border-[#f5efe9] text-[#f5efe9] hover:bg-[#f5efe9] hover:text-[#332f2c]'
              : 'mt-10 border-[#332f2c] text-[#332f2c] hover:bg-[#332f2c] hover:text-[#f5efe9]'
          }`}
        >
          Explore Services
        </motion.button>
      </div>

      {/* Scroll indicator */}
      {!HERO_PHOTO && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[9px] uppercase tracking-[0.3em] text-[#8c7768] font-medium">Scroll</span>
          <div className="animate-scroll-indicator">
            <svg className="w-5 h-5 text-[#8c7768]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </motion.div>
      )}
    </section>
  );
}

/** Marissa's photo, filling the screen. */
/** On phones the photo sits a little to the right, so the whole diffuser shows. */
function PhotoBackground() {
  return (
    <img
      src={HERO_PHOTO}
      alt="Marissa Martin"
      fetchPriority="high"
      className="absolute inset-0 w-full h-full object-cover object-[43.5%_10%] sm:object-[50%_10%]"
    />
  );
}

/**
 * Darkens the photo towards the lettering. It's sized from the words, not the screen, and the mask
 * keeps it off her face where the two meet on short screens. Her face is the exact middle of HERO_PHOTO, so both stay centered,
 * except on phones, where the photo sits a little to the right and --face-x follows her face.
 */
function LetteringFade() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 -z-10 top-[calc(-1*var(--lead))] [--lead:clamp(80px,15vh,150px)] [--face-w:19vw] lg:[--face-w:7.5vw] [--face-x:62%] sm:[--face-x:50%]"
      style={{
        background:
          'linear-gradient(to bottom, rgba(38,36,38,0) 0%, rgba(38,36,38,.03) 4%, rgba(38,36,38,.11) 9%, rgba(38,36,38,.25) 14%, rgba(38,36,38,.42) 20%, rgba(38,36,38,.58) 26%, rgba(38,36,38,.71) 34%, rgba(38,36,38,.82) 46%, rgba(38,36,38,.9) 65%, rgba(38,36,38,.95) 100%)',
        maskImage: 'radial-gradient(ellipse var(--face-w) calc(var(--lead) * 1.05) at var(--face-x) 0, rgba(0,0,0,.2) 45%, #000 100%)',
      }}
    />
  );
}

/** Soft cream backdrop, used until there's a photo. */
function PlainBackground() {
  return (
    <>
      {/* Layered gradient background */}
      <div className="absolute inset-0">
        {/* Base warm gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#ece7e1] via-[#f5efe9] to-[#f5efe9]" />

        {/* Radial warmth in center */}
        <div className="absolute inset-0 bg-radial from-[#e5dfd6]/60 via-transparent to-transparent" />

        {/* Soft accent glow — top right */}
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-[#d2c7ba] rounded-full opacity-25 blur-[120px]" />

        {/* Soft accent glow — bottom left */}
        <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-[#c5bcb1] rounded-full opacity-20 blur-[140px]" />

        {/* Subtle mocha accent — center */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-[#8c7768] rounded-full opacity-[0.07] blur-[100px]" />

        {/* Grain texture overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat',
            backgroundSize: '128px 128px',
          }}
        />
      </div>

      {/* Decorative elements */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.12 }}
        transition={{ duration: 2, delay: 0.5 }}
        className="absolute top-[15%] right-[10%] w-[1px] h-40 bg-gradient-to-b from-transparent via-[#8c7768] to-transparent hidden sm:block"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.12 }}
        transition={{ duration: 2, delay: 0.7 }}
        className="absolute bottom-[20%] left-[8%] w-[1px] h-32 bg-gradient-to-b from-transparent via-[#c5bcb1] to-transparent hidden sm:block"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.08 }}
        transition={{ duration: 2, delay: 0.9 }}
        className="absolute top-[25%] left-[15%] w-24 h-[1px] bg-gradient-to-r from-transparent via-[#8c7768] to-transparent hidden lg:block"
      />
    </>
  );
}
