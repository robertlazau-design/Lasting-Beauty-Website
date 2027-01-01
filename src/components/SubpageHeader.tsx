import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';

/** Top bar for the pages other than home (gallery, about). */
export function SubpageHeader() {
  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-50 bg-[#f5efe9]/95 backdrop-blur-md border-b border-[#e5dfd6] shadow-[0_2px_20px_rgba(51,47,44,0.06)]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-16 lg:h-20 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 text-[#8c7768] hover:text-[#332f2c] transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold hidden sm:inline">
            Back to Home
          </span>
        </Link>

        <Link to="/" className="absolute left-1/2 -translate-x-1/2">
          <span className="font-serif text-xl lg:text-2xl tracking-[0.15em] text-[#332f2c]">
            LASTING <span className="font-script text-2xl lg:text-3xl tracking-normal -ml-1">Beauty</span>
          </span>
        </Link>

        <Link
          to="/?scrollTo=services"
          className="flex items-center gap-1.5 px-4 py-2 bg-[#8c7768] hover:bg-[#726155] text-white text-[10px] font-semibold uppercase tracking-wider rounded-full transition-all shadow-sm active:scale-95"
        >
          <Calendar className="w-3 h-3" />
          <span className="hidden sm:inline">Book Now</span>
        </Link>
      </div>
    </motion.header>
  );
}
