import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { SubpageHeader } from '../components/SubpageHeader';
import { WhySection } from '../components/WhySection';
import { Footer } from '../components/Footer';
import { ABOUT_PHOTO } from '../photos';

// Marissa's own words, Jan 1 2027.
const bio = [
  "Hi, I'm Marissa, the heart behind Lasting Beauty! My passion for beauty and hairstyling goes beyond creating beautiful hairstyles; I love helping others embrace, understand, and care for their natural hair. I'm passionate about curly hair education, healthy hair practices, and creating an environment where everyone feels comfortable, confident, and cared for.",
  "Outside of the salon, I enjoy strength training, growing in my faith, and finding ways to become a better version of myself each day. My relationship with God is an important part of my life. Whether it's through fitness, faith, personal growth, or the connections I make with others, I strive to live a life centered around wellness, positivity, and intention. Ultimately, I believe beauty starts from within, and my hope is to leave a little encouragement and confidence with everyone I encounter.",
];

export function AboutPage() {
  /* Scroll to top on mount, and set the tab title (about.html sets it on a fresh load) */
  useEffect(() => {
    document.title = 'About Lasting Beauty | Marissa Martin, Happy Valley, OR';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#f5efe9] selection:bg-[#8c7768] selection:text-white">
      <SubpageHeader />

      <section className="pt-28 sm:pt-32 lg:pt-40 pb-16 sm:pb-20 lg:pb-24 relative overflow-hidden">
        {/* Decorative blurs */}
        <div className="absolute top-10 left-0 w-80 h-80 bg-[#d2c7ba] rounded-full opacity-15 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#e5dfd6] rounded-full opacity-20 blur-[140px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className={`relative z-10 mx-auto px-6 lg:px-10 ${
            ABOUT_PHOTO ? 'max-w-6xl grid md:grid-cols-2 gap-10 lg:gap-16 items-center' : 'max-w-2xl text-center'
          }`}
        >
          {ABOUT_PHOTO && (
            <img
              src={ABOUT_PHOTO}
              alt="Marissa Martin, owner of Lasting Beauty"
              className="w-full aspect-[3/4] object-cover object-[50%_26%] rounded-3xl border border-[#e5dfd6] bg-[#e5dfd6] shadow-[0_8px_40px_rgba(140,119,104,0.15)]"
            />
          )}

          <div className={ABOUT_PHOTO ? 'text-center md:text-left' : ''}>
            <div className={`w-16 h-[1px] bg-[#8c7768] mb-6 mx-auto ${ABOUT_PHOTO ? 'md:mx-0' : ''}`} />
            <h1 className="text-[#332f2c] mb-8">
              <span className="block font-serif text-3xl sm:text-4xl lg:text-5xl tracking-[0.06em]">ABOUT</span>{' '}
              <span className="block font-script text-5xl sm:text-6xl lg:text-7xl text-[#8c7768] leading-tight">Lasting Beauty</span>
            </h1>
            <p className="font-serif text-xl sm:text-2xl text-[#332f2c] mb-4">Hi, my name is Marissa.</p>
            {bio.map((paragraph) => (
              <p key={paragraph} className="text-base text-[#6d6259] leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
            <div className={`mt-8 flex flex-wrap items-center justify-center gap-3 ${ABOUT_PHOTO ? 'md:justify-start' : ''}`}>
              <Link
                to="/?scrollTo=services"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#8c7768] hover:bg-[#726155] text-white text-[11px] font-semibold uppercase tracking-wider rounded-full transition-all shadow-sm active:scale-95"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book Now</span>
              </Link>
              <Link
                to="/gallery"
                className="inline-flex items-center px-7 py-3.5 border border-[#8c7768] text-[#6d6259] hover:text-[#332f2c] hover:bg-white/60 text-[11px] font-semibold uppercase tracking-wider rounded-full transition-all active:scale-95"
              >
                See My Work
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      <WhySection />
      <Footer />
    </div>
  );
}
