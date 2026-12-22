import { useEffect, useState } from 'react';
import { AnimatePresence, PresenceContext, motion, useReducedMotion } from 'framer-motion';
import { useI18n } from '../../../i18n/I18nProvider';
import { HIGHLIGHTS } from '../../../data/content';
import { EASE, fadeUp, stagger } from '../../../lib/motion';
import { smoothScrollTo } from '../../../lib/smoothScroll';
import { useRevealed } from '../../../lib/reveal';
import { CountUp, ForwardArrow } from '../../../components/ui';
import HeroArt from './HeroArt';

const headerHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 80;

/* ---------- Rolling headline word ---------- */

const mix = (a, b, t) => Math.round(a + (b - a) * t);
const GRADIENT = [
  [0x9d, 0x40, 0xfc], // same stops as .text-brand-gradient
  [0xeb, 0x87, 0xfc],
];
const letterColor = (i, n) => {
  const t = n > 1 ? i / (n - 1) : 0;
  return `rgb(${mix(GRADIENT[0][0], GRADIENT[1][0], t)},${mix(GRADIENT[0][1], GRADIENT[1][1], t)},${mix(GRADIENT[0][2], GRADIENT[1][2], t)})`;
};

/** Longest shared prefix of the phrases, cut back to a word boundary ("the right "). */
function sharedPrefix(phrases) {
  let p = phrases[0];
  for (const s of phrases) while (!s.startsWith(p)) p = p.slice(0, -1);
  const cut = p.lastIndexOf(' ');
  return cut >= 0 ? p.slice(0, cut + 1) : '';
}

/**
 * Line 2 of the headline cycles through `phrases`. Latin rolls letter by letter (each letter
 * carries its slice of the brand gradient, since background-clip can't span transformed spans).
 * Arabic letters are joined, so Arabic rolls the whole phrase instead.
 */
function RollingLine({ phrases, perLetter }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce || phrases.length < 2) return undefined;
    const id = setInterval(() => setI((n) => (n + 1) % phrases.length), 2800);
    return () => clearInterval(id);
  }, [reduce, phrases.length]);

  const phrase = phrases[i];

  if (!perLetter) {
    return (
      <span className="relative block overflow-hidden pb-2 sm:whitespace-nowrap">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={phrase}
            className="text-brand-gradient block"
            initial={{ y: '70%', opacity: 0, filter: 'blur(6px)' }}
            animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: '-70%', opacity: 0, filter: 'blur(6px)' }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {phrase}
          </motion.span>
        </AnimatePresence>
      </span>
    );
  }

  const prefix = sharedPrefix(phrases);
  const longest = Math.max(...phrases.map((s) => s.length));
  const word = phrase.slice(prefix.length);
  const letters = {
    hidden: { y: '105%', rotateX: -80, opacity: 0 },
    show: { y: '0%', rotateX: 0, opacity: 1, transition: { duration: 0.5, ease: EASE } },
    exit: { y: '-105%', rotateX: 80, opacity: 0, transition: { duration: 0.3, ease: [0.55, 0, 0.85, 0.35] } },
  };

  return (
    <span className="block whitespace-nowrap pb-2">
      {[...prefix].map((ch, k) => (
        <span key={k} style={{ color: letterColor(k, longest) }}>
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
      <span className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom [perspective:600px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={word}
            className="inline-block"
            initial="hidden"
            animate="show"
            exit="exit"
            variants={{ show: { transition: { staggerChildren: 0.035 } }, exit: { transition: { staggerChildren: 0.02 } } }}
          >
            {[...word].map((ch, k) => (
              <motion.span key={k} variants={letters} className="inline-block origin-bottom" style={{ color: letterColor(prefix.length + k, longest) }}>
                {ch}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}

/* ---------- How it works: the four steps, always visible ---------- */

function HeroSteps() {
  const { m } = useI18n();
  return (
    <ol className="relative mt-10 grid max-w-[34rem] grid-cols-4">
      {/* Rail between the first and last dot centres */}
      <div className="absolute inset-x-[12.5%] top-[15px] h-0.5 rounded-full bg-gradient-to-r from-violet-deep to-violet-light rtl:bg-gradient-to-l" aria-hidden="true"></div>
      {m.home.hero.steps.map((label, i) => (
        <li key={label} className="relative flex flex-col items-center gap-2 text-center">
          <span className="grid h-8 w-8 place-items-center rounded-full border border-violet-light bg-gradient-to-br from-violet-light to-violet text-xs font-bold text-ink shadow-violet">
            {i + 1}
          </span>
          <span className="text-xs font-semibold text-white xl:text-sm">{label}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Stats ---------- */

function HeroStats() {
  const { m } = useI18n();
  return (
    <motion.dl
      variants={stagger(0.1, 0.2)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      className="grid grid-cols-2 gap-y-8 border-t border-white/15 pt-8 sm:pt-10 lg:grid-cols-4 lg:divide-x lg:divide-white/15 lg:rtl:divide-x-reverse"
    >
      {HIGHLIGHTS.map((h) => (
        <motion.div key={h.id} variants={fadeUp} className="flex flex-col-reverse lg:px-8 lg:first:ps-0 xl:px-14">
          <dt className="mt-1.5 text-base font-semibold text-white/90 sm:text-lg xl:text-xl">{m.home.highlights[h.id].label}</dt>
          <dd className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            <CountUp value={h.value} />
            {m.home.highlights[h.id].suffix}
          </dd>
        </motion.div>
      ))}
    </motion.dl>
  );
}

/* ---------- Section ---------- */

function HeroSection({ onStart }) {
  const { t, m, lang } = useI18n();
  const revealed = useRevealed();

  const scrollToPackages = (e) => {
    e.preventDefault();
    smoothScrollTo('#packages-section', { offset: -(headerHeight() + 16) });
  };

  return (
    // Full-bleed: breaks out of <main>'s max width and top padding so it runs flush with the header.
    <section aria-labelledby="hero-title" className="relative isolate mx-[calc(50%-50vw)] -mt-6 overflow-x-clip bg-ink sm:-mt-10">
      {/* Background blooms */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-64 top-[30rem] h-[54rem] w-[54rem] rounded-full bg-[radial-gradient(closest-side,rgba(51,2,111,0.9),rgba(51,2,111,0.45)_45%,transparent)]"></div>
        <div className="absolute -right-48 -top-16 h-[50rem] w-[50rem] rounded-full bg-[radial-gradient(closest-side,rgba(126,28,252,0.15),rgba(126,28,252,0.075)_45%,transparent)]"></div>
      </div>

      <div className="container-site pt-10 lg:pt-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.12fr] lg:gap-6">
          <motion.div variants={stagger(0.12)} initial="hidden" animate={revealed ? 'show' : 'hidden'} className="relative z-10">
            <motion.h1
              id="hero-title"
              variants={fadeUp}
              className="text-[2.75rem] font-bold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-[3.4rem] xl:text-7xl 2xl:text-[5.4rem] rtl:leading-[1.3]"
            >
              <span className="sr-only">
                {t('home.hero.titleLine1')} {m.home.hero.titleRotating[0]}
              </span>
              <span aria-hidden="true">
                {t('home.hero.titleLine1')}
                <RollingLine phrases={m.home.hero.titleRotating} perLetter={lang !== 'ar'} />
              </span>
            </motion.h1>

            <motion.p variants={fadeUp} className="mt-5 max-w-[42rem] text-lg font-medium leading-[1.9] text-white sm:text-[1.15rem] 2xl:text-[1.3rem]">
              {t('home.hero.sub1')}
              <br />
              {t('home.hero.sub2')}
            </motion.p>

            <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-4 xl:gap-6">
              <button onClick={onStart} className="btn-brand group h-14 px-7 text-lg xl:h-[4.25rem] xl:px-10 xl:text-xl">
                {t('home.hero.ctaPrimary')}
                <ForwardArrow className="transition-transform duration-300 group-hover:-translate-x-1 ltr:group-hover:translate-x-1" />
              </button>
              <a href="#packages-section" onClick={scrollToPackages} className="btn-outline h-14 px-7 text-lg xl:h-[4.25rem] xl:text-xl">
                <i className="fa-solid fa-layer-group"></i>
                {t('home.hero.ctaSecondary')}
              </a>
            </motion.div>

            <motion.div variants={fadeUp}>
              <HeroSteps />
            </motion.div>
          </motion.div>

          {/* The side padding leaves room for the card that overhangs the art's left edge.
              In RTL the art sits against the left edge, so give that card some room there too. */}
          <div className="-mx-4 px-[9%] sm:mx-0 sm:px-[7%] lg:px-0 lg:rtl:pl-12">
            <HeroArt />
          </div>
        </div>
      </div>

      <div className="container-site mt-12 pb-20 lg:mt-6">
        <HeroStats />
      </div>
    </section>
  );
}

export default function Hero(props) {
  // App wraps pages in <AnimatePresence initial={false}>, which tells every motion child to skip
  // its entrance. The hero's entrance is the point, so opt this section out of that context.
  return (
    <PresenceContext.Provider value={null}>
      <HeroSection {...props} />
    </PresenceContext.Provider>
  );
}
